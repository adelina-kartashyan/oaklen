# Oaklen prototype

Responsive coded prototype of the Oaklen site, built from the Figma file.
Next.js 15 · React 19 · TypeScript · Tailwind CSS v4 · mock data (no backend).

## Open and run in VS Code

1. Install **Node.js 20 or newer** from https://nodejs.org (LTS).
2. Unzip this folder and open it in VS Code (File › Open Folder… › `oaklen`).
3. Open the terminal in VS Code (View › Terminal) and run:

   ```bash
   npm install
   npm run dev
   ```

4. Open http://localhost:3000 in your browser. Pages: `/`, `/shop`, `/products/danish-court-lounge`, `/bag`, `/checkout`, `/help`.
   Edits to files reload the page automatically.

## Fonts (as in Figma)

- Headings, navigation, buttons: **Real Head Pro** (licensed). If it's installed on your computer it is used automatically.
  You can also copy the font files into `public/fonts` (see the README there).
- Body text: **Lato**, loaded from Google Fonts.
- Without Real Head Pro, **Figtree** stands in for headings.

## Where things are

- `src/app` – pages (`page.tsx` = home, `shop`, `products/[id]`, `bag`, `checkout`, `help`)
- `src/components` – UI pieces (`layout` = navigation, menus, search, footer; `home`, `product`, `checkout`, `help`, `ui`)
- `src/data` – mock content (products, shop filters, product details)
- `src/lib/navMenu.ts` – top menu structure (Shop › Sofas › types, Rooms, Sale, Resources)
- `src/app/globals.css` – colours, type styles, breakpoints and animations
- `public/images`, `public/icons` – images and icons exported from Figma
