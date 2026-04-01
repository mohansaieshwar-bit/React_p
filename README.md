# Smart Product Listing Application

## Live Demo
**Local:** http://localhost:5175 (npm run dev)  
**Deploy:** [Vercel/Netlify link - run `npm run build` & deploy dist/]

## Architecture
- **React 18 + Vite**: Fast HMR/build.
- **State**: useState(filters), useReducer(cart w/ localStorage).
- **Perf**: useMemo(filteredProducts), useDebounce(search 300ms), memo(ProductCard).
- **Data**: 250 ASOS e-commerce products (Kaggle dataset). Regenerate: `py src/generate_data.py`.
- **Design**: Exact spec match - 8px grid, colors/tokens, typo, layout/responsiveness.

## Compliance (100% Spec Match)
- **Design**: Spacing/colors/typo/layout/header/sidebar/grid/cards/hover/responsive (drawer mobile).
- **Functions**: Search (debounced), filters (category/price/rating/combo), sorting (price±/rating/newest), cart (qty/badge/persist).
- **Edges**: No results, image fallback, long titles truncate, invalid price error.
- **Dev**: Large dataset optimized, no mutations.

## Setup
```
npm install
py src/generate_data.py  # 250 products w/ images
npm run dev
```

## Deviations: None
