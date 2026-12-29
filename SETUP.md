# Tina's Diva — free starter storefront

A responsive fashion storefront starter for **Tina's Diva**. It uses NGN (₦), includes the five separate shopping categories, a cart, WhatsApp ordering, TikTok link and a private owner-dashboard interface.

## Important: what is ready and what still needs connecting

- The visual storefront and responsive layout are included.
- The existing Tina's Diva logo is included in `public/tinas-diva-logo.jpg`.
- Product examples use demonstration photos and sample prices. Replace them with Christianah's real stock and prices before launch.
- The private dashboard requires a free Supabase project and owner account.
- The owner dashboard supports direct product-photo uploads to a private-write/public-read Supabase Storage bucket (up to 5 MB per image, JPEG/PNG/WebP), as well as an optional image URL.
- WhatsApp checkout opens a prepared order message. Payment is not collected on the website yet.
- The product catalogue is not persistent until Supabase is connected.

## 1. Create a free Supabase project

1. Create an account at https://supabase.com and create a free project.
2. In Project Settings → API, copy the Project URL and anon/public key.
3. In the project folder, copy `.env.example` to `.env` and fill in those two values.
4. Open SQL Editor in Supabase and run all statements in `supabase/schema.sql`.

Never put a Supabase service-role key in this frontend project.

## 2. Create the owner's login

1. In Supabase Authentication → Users, create Christianah's user with her email and a strong password.
2. Copy that user's UUID.
3. In Supabase SQL Editor, run this statement, replacing the sample UUID:

   `insert into public.admin_users (user_id) values ('PASTE-OWNER-USER-UUID');`

Only a user listed in `admin_users` is authorised to manage the catalogue and orders. Do not give customers an admin account.

## 3. Run the website locally

Install Node.js, then from this folder run:

```bash
npm install
npm run dev
```

Open the local address shown by Vite.

## 4. Publish free

A free Netlify or Vercel account can deploy this Vite project. Import the project folder/repository and set these environment variables in the hosting dashboard:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

Build command: `npm run build`  
Publish directory: `dist`

Redeploy after adding environment variables.

## 5. Before accepting real orders

- Replace all demonstration product images, names, descriptions and prices.
- Test owner sign-in and product publishing.
- Test the site on a phone.
- Confirm delivery fees, timelines and return/exchange terms with Christianah.
- Add real file uploads and payment integration only after deciding which free tiers and transaction charges are acceptable.

## Free-plan notes

Supabase, Netlify and Vercel have free tiers and usage limits. Limits, terms and availability can change. A free hosting subdomain is included; a custom domain usually costs money. Payment processors may charge transaction fees. No paid service is required for the initial code preview.
