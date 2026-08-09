# Luxury Price Compare

Static mobile-first luxury shopping price comparator.

## Deploy
Upload this folder/repository to Vercel as a static site. No build command is required.

## Logic
- France uses the same EUR list price as Spain.
- Spain and France use separately editable Global Blue effective refund percentages.
- Japan tax-free is calculated as tax-inclusive list price / 1.1, with optional extra fee.
- UK can be switched between local retail and direct export to Hong Kong (VAT removed).
- FX updater uses Frankfurter / ECB reference rates and all rates remain manually editable.
