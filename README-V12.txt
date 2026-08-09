Dorothy’s Luxury Guide V12 — GitHub Ready

Files to upload to the repository root:
- index.html
- app-v12.js
- style-v12.css
- README-V12.txt (optional)

V12 updates:
- Replaces the CSS-drawn Instagram mark with a clean inline SVG icon in the header and footer.
- Keeps both Instagram handles clickable to Dorothy’s Instagram profile.
- Strengthens the site-wide watermark slightly.
- Watermark lines now use the same font size and weight, with more breathing room between @dordordorothy and LUXURY GUIDE.
- Comparison-result watermark remains more visible than the site-wide background watermark.
- Retains all V10.01 calculation, tax, exchange-rate, Wishlist, new-product and tied-lowest-price logic.
- Keeps the existing localStorage keys so saved Wishlist/settings are preserved when upgrading.

Cache busting:
- index.html references style-v12.css?v=11 and app-v12.js?v=11.

V12 updates:
- Global watermarks moved inward and closer together to avoid edge clipping on mobile screenshots.
- Comparison-result watermark is centered over the price table.
- UK default mode is general shopping with no VAT refund.
- UK note added: department stores may arrange VAT-free shipping to Hong Kong.
