export default function Sidebar({
  categories,
  selectedCategories,
  onCategoryToggle,
  minPrice,
  maxPrice,
  minRating,
  onMinPriceChange,
  onMaxPriceChange,
  onMinRatingChange,
  onClearFilters,
  mobileOpen,
  onClose,
  invalidPriceRange,
}) {
  return (
    <aside className={`sidebar ${mobileOpen ? "sidebar-open" : ""}`}>
      <div className="sidebar-header">
        <h2 className="heading-h2">Filters</h2>
        <button type="button" className="sidebar-close" onClick={onClose}>
          ✕
        </button>
      </div>

      <div className="filter-group">
        <h3 className="heading-h3">Category</h3>
        <div className="filter-list">
          {categories.map((category) => (
            <label key={category} className="checkbox-row">
              <input
                type="checkbox"
                checked={selectedCategories.includes(category)}
                onChange={() => onCategoryToggle(category)}
              />
              <span>{category}</span>
            </label>
          ))}
        </div>
      </div>

      <div className="filter-group">
        <h3 className="heading-h3">Price Range</h3>
        <div className="price-row">
          <input
            type="number"
            className="text-control"
            placeholder="Min"
            value={minPrice}
            onChange={(e) => onMinPriceChange(e.target.value)}
          />
          <input
            type="number"
            className="text-control"
            placeholder="Max"
            value={maxPrice}
            onChange={(e) => onMaxPriceChange(e.target.value)}
          />
        </div>

        {invalidPriceRange && (
          <p className="caption-text error-text">
            Min price cannot be greater than max price.
          </p>
        )}
      </div>

      <div className="filter-group">
        <h3 className="heading-h3">Rating</h3>
        <select
          className="select-control"
          value={minRating}
          onChange={(e) => onMinRatingChange(e.target.value)}
        >
          <option value="">All Ratings</option>
          <option value="4">4★ & above</option>
          <option value="3">3★ & above</option>
          <option value="2">2★ & above</option>
        </select>
      </div>

      <button type="button" className="primary-button" onClick={onClearFilters}>
        Clear Filters
      </button>
    </aside>
  );
}