# Dream Solar Energy — Official E-Commerce Web Platform

Modern, responsive e-commerce web platform for **Dream Solar Energy** — South Punjab's premier solar engineering and hardware retail company located on Allama Iqbal Road, Vehari, Pakistan.

Built with **Next.js (App Router)**, **React 19**, **TypeScript**, and **Tailwind CSS**.

---

## 🏢 Business Overview

- **Company**: Dream Solar Energy
- **Proprietor**: Muhammad Tariq Mahmood
- **Head Office**: Allama Iqbal Road, Near Bank of Punjab, Vehari, Punjab, Pakistan
- **Contact / WhatsApp**: [+92 320 2200884](https://wa.me/923202200884) / `0320-2200884`
- **Coverage**: Vehari, Burewala, Mailsi, Multan, Khanewal, Lodhran, and surrounding districts of South Punjab
- **Offerings**: Tier-1 Solar Panels, Hybrid Inverters, Lithium LiFePO4 Batteries, Electric Infrared Stoves & Induction Cooktops, Electric Water Geysers, Room Heaters, Solar VFD Tube Well Pumping Systems, and Turnkey Solar Packages.

---

## 🛒 E-Commerce & Catalog System

The platform features an automated product catalog and e-commerce shopping experience tailored for the Pakistani solar industry:

1. **Automated Image Optimization & Catalog Generation**:
   - Reads image files from category subfolders.
   - Cleans filenames into professional product titles (normalizes capitalization like `kW`, `PV`, `IP65`, `VFD`, fixes typos, strips duplicate file suffixes).
   - Generates 1000x1000 square retina images with clean white backgrounds, WebP compression, and JPG fallback.
   - Generates a single data file (`content/products.json` and `content/products.ts`) containing all products, categories, specs, warranties, and pricing estimates.
2. **Products Next to Packages**:
   - Turnkey solar systems (4kW to 20kW+, Solar Tube Wells) are displayed alongside individual products on both the Home page and the Products page so customers can easily compare buying individual components versus full turnkey setups.
3. **Interactive Inquiry Cart & WhatsApp Checkout**:
   - Customers can add products to an Inquiry Cart (`CartDrawer`).
   - 1-click checkout compiles an organized WhatsApp order message with selected items, quantities, and price estimates directly to Dream Solar's sales team.
4. **Product Detail Pages**:
   - Static pre-rendering (`generateStaticParams`) with rich image gallery, specs table, feature checklist, warranty terms, related products, and Schema.org `Product` JSON-LD for top search ranking.
5. **Search, Filter & Sorting**:
   - Real-time search across product names, brands, specs, and descriptions.
   - Category filtering and sorting (Featured, A–Z, Z–A, Price Low–High, Price High–Low).

---

## 📂 How to Add a New Product or Category

### Adding a New Product

1. **Place the product image** into its appropriate category folder inside:
   ```
   product-catalog-source/<CategoryName>/
   ```
   *Examples:*
   - `product-catalog-source/Inverters/Fronus 8kw smart inverter.jpeg`
   - `product-catalog-source/Stoves/Haier induction cooker.jpeg`
   - `product-catalog-source/Geysers/Super Asia 35 liter geyser.jpeg`

2. **Run the automated catalog generator**:
   ```bash
   npm run catalog
   ```
   This will automatically:
   - Clean the file name into a professional title (e.g., "Fronus 8 kW Smart Inverter").
   - Resize, center on a square canvas, and generate high-efficiency WebP and JPG fallback images in `public/images/products/<category>/`.
   - Update `content/products.json` and `content/products.ts`.
   - Dynamically generate the new `/products/[slug]` detail page and add it to `sitemap.xml`.

3. **(Optional) Customize product specs or price**:
   Open `content/products.json` and edit any product's `price`, `specs`, `warranty`, or `features` directly without touching any page code.

---

### Adding a New Category

1. Create a new folder inside `product-catalog-source/`, for example:
   ```
   product-catalog-source/Solar Lights/
   ```
2. Drop your product images inside the new folder.
3. Run:
   ```bash
   npm run catalog
   ```
4. The script automatically registers the new category, processes the images, adds it to the category grid, navigation, and creates `/products/category/solar-lights`.

---

## 🌐 Website Architecture & Routes

| Route | Page File | Description |
| :--- | :--- | :--- |
| `/` | `app/page.tsx` | Panoramic Hero, Tension Scene, Category Showcase Grid, Turnkey Packages next to Products, Hardware Crucible, Interactive Savings Calculator, and Real Installations. |
| `/products` | `app/products/page.tsx` | Full e-commerce catalog with search bar, category tabs, sorting, view modes (Dual View, Products only, Packages only). |
| `/products/[slug]` | `app/products/[slug]/page.tsx` | Individual product view with large 1:1 image, full specs, WhatsApp order, Add to Cart, warranty terms, and related products. |
| `/products/category/[category]` | `app/products/category/[category]/page.tsx` | Category-specific product pages (Inverters, Batteries, Stoves, Geysers, Heaters, Solar VFD, Solar Panels). |
| `/about` | `app/about/page.tsx` | Company background, engineering standards, proprietor profile (Muhammad Tariq Mahmood), and showroom info. |
| `/services` | `app/services/page.tsx` | Turnkey residential, commercial, industrial, agricultural tube well installations and MEPCO net-metering. |
| `/calculator` | `app/calculator/page.tsx` | Interactive Solar Bill & Capacity Calculator with real-time PKR savings calculations. |
| `/contact` | `app/contact/page.tsx` | Office address on Allama Iqbal Road, Google Maps link, phone & WhatsApp contact, and survey booking form. |
| `/sitemap.xml` | `app/sitemap.ts` | Dynamic XML sitemap listing all static routes, categories, and product detail URLs for SEO indexing. |

---

## 🎨 Design System & Visual Identity

- **Solar Navy**: `#0B172E`
- **Solar Deep**: `#060E1E`
- **Solar Amber / Gold**: `#F59E0B` / `#D97706`
- **Solar Emerald**: `#10B981` (WhatsApp & In-Stock accents)
- **Background**: Modern Alabaster (`#F8F9FA`) and pure white cards (`#FFFFFF`)
- **Typography**: Display font `Outfit` paired with `Plus Jakarta Sans`

---

## 🛠️ Tech Stack & Key Libraries

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript 5
- **UI Library**: React 19
- **Icons**: Lucide React
- **Styling**: Tailwind CSS
- **Image Processing**: Python Pillow (1000x1000 retina square canvas with WebP & JPG fallback)
- **State Management**: React Context (`CartContext` and `QuoteModalContext`) with `localStorage` persistence

---

## 🚀 Development & Production Commands

```bash
# 1. Install dependencies
npm install

# 2. Run automated catalog generator & image optimizer
npm run catalog

# 3. Start local development server
npm run dev

# 4. Create production build
npm run build

# 5. Start production server
npm run start
```
