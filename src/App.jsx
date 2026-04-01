import { useEffect, useMemo, useReducer, useState } from "react";
import Header from "./components/Header";
import Sidebar from "./components/Sidebar";
import ProductGrid from "./components/ProductGrid";
import { categories as rawCategories, products as rawProducts } from "./data";
import useDebounce from "./hooks/useDebounce";

const FALLBACK_IMAGE = "https://via.placeholder.com/600x400?text=No+Image";

const initialFilters = {
  search: "",
  categories: [],
  minPrice: "",
  maxPrice: "",
  minRating: "",
  sortBy: "newest",
};

function cartReducer(state, action) {
  switch (action.type) {
    case "INITIALIZE":
      return action.payload;
    case "ADD_TO_CART": {
      const existing = state.find((item) => item.id === action.payload.id);

      if (existing) {
        return state.map((item) =>
          item.id === action.payload.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [...state, { ...action.payload, quantity: 1 }];
    }
    default:
      return state;
  }
}

function normalizeProducts(items) {
  return items
    .filter((item) => item && item.title)
    .map((item, index) => ({
      id: item.id ?? index + 1,
      title: String(item.title ?? "Untitled Product"),
      price: Number(item.price ?? 0),
      category: String(item.category ?? "Other"),
      rating: Math.min(5, Math.max(0, Number(item.rating ?? 0))),
      image: item.image || "",
      createdAt: item.createdAt || "2026-03-01",
    }));
}

export default function App() {
  const [filters, setFilters] = useState(initialFilters);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [cart, dispatch] = useReducer(cartReducer, []);

  const products = useMemo(() => normalizeProducts(rawProducts), []);
  const categories = useMemo(() => {
    const dataCategories =
      rawCategories?.length > 0
        ? rawCategories
        : [...new Set(products.map((product) => product.category))];
    return dataCategories.filter(Boolean);
  }, [products]);

  const debouncedSearch = useDebounce(filters.search, 300);

  useEffect(() => {
    const storedCart = localStorage.getItem("cart");
    if (storedCart) {
      try {
        dispatch({ type: "INITIALIZE", payload: JSON.parse(storedCart) });
      } catch {
        dispatch({ type: "INITIALIZE", payload: [] });
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("cart", JSON.stringify(cart));
  }, [cart]);

  const invalidPriceRange =
    filters.minPrice !== "" &&
    filters.maxPrice !== "" &&
    Number(filters.minPrice) > Number(filters.maxPrice);

  const filteredProducts = useMemo(() => {
    let result = [...products];

    if (debouncedSearch.trim()) {
      const query = debouncedSearch.trim().toLowerCase();
      result = result.filter((product) =>
        product.title.toLowerCase().includes(query)
      );
    }

    if (filters.categories.length > 0) {
      result = result.filter((product) =>
        filters.categories.includes(product.category)
      );
    }

    if (filters.minPrice !== "" && !Number.isNaN(Number(filters.minPrice))) {
      result = result.filter(
        (product) => product.price >= Number(filters.minPrice)
      );
    }

    if (filters.maxPrice !== "" && !Number.isNaN(Number(filters.maxPrice))) {
      result = result.filter(
        (product) => product.price <= Number(filters.maxPrice)
      );
    }

    if (filters.minRating !== "") {
      result = result.filter(
        (product) => product.rating >= Number(filters.minRating)
      );
    }

    switch (filters.sortBy) {
      case "low-high":
        result.sort((a, b) => a.price - b.price);
        break;
      case "high-low":
        result.sort((a, b) => b.price - a.price);
        break;
      case "rating":
        result.sort((a, b) => b.rating - a.rating);
        break;
      case "newest":
      default:
        result.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        break;
    }

    return result;
  }, [products, debouncedSearch, filters]);

  const cartCount = useMemo(
    () => cart.reduce((total, item) => total + item.quantity, 0),
    [cart]
  );

  function updateFilter(name, value) {
    setFilters((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  function toggleCategory(category) {
    setFilters((prev) => ({
      ...prev,
      categories: prev.categories.includes(category)
        ? prev.categories.filter((item) => item !== category)
        : [...prev.categories, category],
    }));
  }

  function clearFilters() {
    setFilters(initialFilters);
  }

  function handleAddToCart(product) {
    dispatch({ type: "ADD_TO_CART", payload: product });
  }

  return (
    <div className="app-shell">
      <Header
        search={filters.search}
        onSearchChange={(value) => updateFilter("search", value)}
        cartCount={cartCount}
        onOpenFilters={() => setMobileFiltersOpen(true)}
      />

      <main className="page-container">
        <Sidebar
          categories={categories}
          selectedCategories={filters.categories}
          onCategoryToggle={toggleCategory}
          minPrice={filters.minPrice}
          maxPrice={filters.maxPrice}
          minRating={filters.minRating}
          onMinPriceChange={(value) => updateFilter("minPrice", value)}
          onMaxPriceChange={(value) => updateFilter("maxPrice", value)}
          onMinRatingChange={(value) => updateFilter("minRating", value)}
          onClearFilters={clearFilters}
          mobileOpen={mobileFiltersOpen}
          onClose={() => setMobileFiltersOpen(false)}
          invalidPriceRange={invalidPriceRange}
        />

        {mobileFiltersOpen && (
          <div
            className="drawer-backdrop"
            onClick={() => setMobileFiltersOpen(false)}
          />
        )}

        <section className="products-section">
          <div className="products-toolbar">
            <h1 className="heading-h1">Products</h1>

            <select
              className="select-control"
              value={filters.sortBy}
              onChange={(e) => updateFilter("sortBy", e.target.value)}
            >
              <option value="newest">Newest</option>
              <option value="low-high">Price: Low to High</option>
              <option value="high-low">Price: High to Low</option>
              <option value="rating">Rating</option>
            </select>
          </div>

          {invalidPriceRange ? (
            <div className="empty-state">Please enter a valid price range.</div>
          ) : (
            <ProductGrid
              products={filteredProducts}
              onAddToCart={handleAddToCart}
              fallbackImage={FALLBACK_IMAGE}
            />
          )}
        </section>
      </main>
    </div>
  );
}