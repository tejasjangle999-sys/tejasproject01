/*
# Add offer response and market price functions

Plain-English summary:
Two functions the app calls to keep deal making safe and to give fair price guidance.

1. respond_to_offer(offer_id, status)
- Farmers can accept or decline a pending offer on their own listing.
- Retailers can withdraw their own pending offer.
- Each offer can only be responded to once.

2. market_price_reference(crop, unit)
- Returns the average price per unit and the number of accepted deals for a crop and unit over the last 90 days.
- Only aggregated figures are returned, so individual offers from other businesses are never exposed.

3. Security
- Both functions run with elevated rights so they can apply the rules above safely.
- They are callable only by signed-in users. Anonymous visitors cannot call them.

4. Important notes
- Accepting an offer does not automatically close the listing; farmers close it themselves.
*/

CREATE OR REPLACE FUNCTION public.respond_to_offer(p_offer_id uuid, p_status text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_offer offers%ROWTYPE;
  v_farmer_id uuid;
BEGIN
  SELECT * INTO v_offer FROM offers WHERE id = p_offer_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Offer not found';
  END IF;

  IF v_offer.status <> 'pending' THEN
    RAISE EXCEPTION 'This offer has already been responded to';
  END IF;

  IF p_status IN ('accepted', 'declined') THEN
    SELECT farmer_id INTO v_farmer_id FROM listings WHERE id = v_offer.listing_id;
    IF v_farmer_id IS DISTINCT FROM auth.uid() THEN
      RAISE EXCEPTION 'Only the farmer can respond to this offer';
    END IF;
  ELSIF p_status = 'withdrawn' THEN
    IF v_offer.retailer_id IS DISTINCT FROM auth.uid() THEN
      RAISE EXCEPTION 'Only the retailer can withdraw this offer';
    END IF;
  ELSE
    RAISE EXCEPTION 'Invalid status';
  END IF;

  UPDATE offers SET status = p_status, responded_at = now() WHERE id = p_offer_id;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.respond_to_offer(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.respond_to_offer(uuid, text) TO authenticated;

CREATE OR REPLACE FUNCTION public.market_price_reference(p_crop text, p_unit text)
RETURNS TABLE (avg_price numeric, deal_count bigint)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT round(avg(o.price_per_unit), 2), count(*)
  FROM offers o
  JOIN listings l ON l.id = o.listing_id
  WHERE o.status = 'accepted'
    AND lower(l.crop) = lower(p_crop)
    AND l.unit = p_unit
    AND o.responded_at > now() - interval '90 days';
$$;

REVOKE EXECUTE ON FUNCTION public.market_price_reference(text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.market_price_reference(text, text) TO authenticated;
