# KisanDirect

A marketplace where farmers sell produce directly to retailers.

## Features

**Farmers**
- List crops with quantity, unit and asking price
- See all offers, then accept or decline them
- Close a listing

**Retailers**
- Browse open listings
- Send price offers
- Track offers and withdraw pending ones

**Both**
- See the average accepted price for a crop over the last 90 days

Pickup and payment are arranged directly between the farmer and the retailer.

## Tech stack

React, TypeScript, Vite, Tailwind CSS and Supabase (login and database)

## Setup

You need Node.js (20.19+ or 22.12+) and a Supabase project.

1. Clone and install:

   ```bash
   git clone https://github.com/tejasjangle999-sys/tejasproject01.git
   cd tejasproject01
   npm install
   ```

2. In the Supabase SQL Editor, run the files in `supabase/migrations/` in date order.

3. In Supabase Authentication settings, turn off "Confirm email" (the current sign up needs this).

4. Create a `.env` file in the project folder:

   ```
   VITE_SUPABASE_URL=your-project-url
   VITE_SUPABASE_ANON_KEY=your-anon-key
   ```

5. Start the app:

   ```bash
   npm run dev
   ```

## Scripts

| Command | Use |
| --- | --- |
| `npm run dev` | Start locally |
| `npm run build` | Build for production |
| `npm run lint` | Check code style |
| `npm run typecheck` | Check types |
