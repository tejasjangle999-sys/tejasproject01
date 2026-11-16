/*
# Create marketplace tables (profiles, listings, offers)

Plain-English summary:
Farmers and retailers each get a profile. Farmers publish produce listings with an asking price per unit. Retailers send price offers on open listings. Farmers accept or decline offers.

1. New Tables
- `profiles`: one row per signed-in account. Stores role (farmer or retailer), full name, business name and location.
- `listings`: produce a farmer has for sale (crop, category, quantity, unit, asking price per unit, availability date, location, description, open/closed status).
- `offers`: a retailer's price offer on a listing (price per unit, quantity, message, status pending/accepted/declined/withdrawn).

2. Helper function
- `farmer_owns_listing(listing_id)`: checks ownership without re-triggering row rules, used by the offers policies.

3. Security
- Row level security enabled on all three tables.
- Profiles: any signed-in user can read profiles (business directory). Users can create and edit only their own profile. Role cannot be changed after creation.
- Listings: signed-in users see open listings, their own listings, and listings they have sent an offer on. Only farmers can create listings, and only for themselves. Farmers can edit or delete their own listings.
- Offers: retailers create offers for themselves on open listings they do not own. Retailers and the listing farmer can read an offer. Offers cannot be edited directly; status changes go through a controlled function.

4. Important notes
- No rows are deleted by this migration.
- Indexes are added on foreign keys and common filters.
*/

CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role text NOT NULL CHECK (role IN ('farmer', 'retailer')),
  full_name text NOT NULL,
  business_name text NOT NULL,
  location text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS listings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  farmer_id uuid NOT NULL DEFAULT auth.uid() REFERENCES profiles(id) ON DELETE CASCADE,
  crop text NOT NULL,
  category text NOT NULL CHECK (category IN ('vegetables', 'fruit', 'grains', 'dairy', 'livestock', 'herbs', 'other')),
  quantity numeric NOT NULL CHECK (quantity > 0),
  unit text NOT NULL CHECK (unit IN ('kg', 'lb', 'ton', 'crate', 'bushel', 'dozen', 'head')),
  asking_price numeric NOT NULL CHECK (asking_price > 0),
  available_from date NOT NULL DEFAULT CURRENT_DATE,
  location text NOT NULL DEFAULT '',
  description text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'closed')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS offers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id uuid NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
  retailer_id uuid NOT NULL DEFAULT auth.uid() REFERENCES profiles(id) ON DELETE CASCADE,
  price_per_unit numeric NOT NULL CHECK (price_per_unit > 0),
  quantity numeric NOT NULL CHECK (quantity > 0),
  message text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'declined', 'withdrawn')),
  created_at timestamptz NOT NULL DEFAULT now(),
  responded_at timestamptz
);

CREATE INDEX IF NOT EXISTS listings_farmer_id_idx ON listings (farmer_id);
CREATE INDEX IF NOT EXISTS listings_status_crop_idx ON listings (status, crop);
CREATE INDEX IF NOT EXISTS offers_listing_id_idx ON offers (listing_id);
CREATE INDEX IF NOT EXISTS offers_retailer_id_idx ON offers (retailer_id);

CREATE OR REPLACE FUNCTION public.farmer_owns_listing(p_listing_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM listings WHERE id = p_listing_id AND farmer_id = auth.uid()
  );
$$;

REVOKE EXECUTE ON FUNCTION public.farmer_owns_listing(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.farmer_owns_listing(uuid) TO authenticated;

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE listings ENABLE ROW LEVEL SECURITY;
ALTER TABLE offers ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT ON profiles TO authenticated;
GRANT UPDATE (full_name, business_name, location) ON profiles TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON listings TO authenticated;
GRANT SELECT, INSERT ON offers TO authenticated;

DROP POLICY IF EXISTS "select_profiles" ON profiles;
CREATE POLICY "select_profiles" ON profiles FOR SELECT
  TO authenticated USING (true);

DROP POLICY IF EXISTS "insert_own_profile" ON profiles;
CREATE POLICY "insert_own_profile" ON profiles FOR INSERT
  TO authenticated WITH CHECK (id = auth.uid());

DROP POLICY IF EXISTS "update_own_profile" ON profiles;
CREATE POLICY "update_own_profile" ON profiles FOR UPDATE
  TO authenticated USING (id = auth.uid()) WITH CHECK (id = auth.uid());

DROP POLICY IF EXISTS "select_visible_listings" ON listings;
CREATE POLICY "select_visible_listings" ON listings FOR SELECT
  TO authenticated USING (
    status = 'open'
    OR farmer_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM offers o WHERE o.listing_id = listings.id AND o.retailer_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "insert_own_listing" ON listings;
CREATE POLICY "insert_own_listing" ON listings FOR INSERT
  TO authenticated WITH CHECK (
    farmer_id = auth.uid()
    AND EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'farmer')
  );

DROP POLICY IF EXISTS "update_own_listing" ON listings;
CREATE POLICY "update_own_listing" ON listings FOR UPDATE
  TO authenticated USING (farmer_id = auth.uid()) WITH CHECK (farmer_id = auth.uid());

DROP POLICY IF EXISTS "delete_own_listing" ON listings;
CREATE POLICY "delete_own_listing" ON listings FOR DELETE
  TO authenticated USING (farmer_id = auth.uid());

DROP POLICY IF EXISTS "select_related_offers" ON offers;
CREATE POLICY "select_related_offers" ON offers FOR SELECT
  TO authenticated USING (
    retailer_id = auth.uid() OR public.farmer_owns_listing(listing_id)
  );

DROP POLICY IF EXISTS "insert_own_offer" ON offers;
CREATE POLICY "insert_own_offer" ON offers FOR INSERT
  TO authenticated WITH CHECK (
    retailer_id = auth.uid()
    AND status = 'pending'
    AND EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'retailer')
    AND EXISTS (
      SELECT 1 FROM listings l
      WHERE l.id = listing_id AND l.status = 'open' AND l.farmer_id <> auth.uid()
    )
  );
