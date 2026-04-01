import logoImage from '../img/Hlogo.png';

export default function Header({
  search,
  onSearchChange,
  cartCount,
  onOpenFilters,
}) {
  return (
    <header className="site-header">
      <img src={logoImage} alt="ShopEasy" className="logo"  />

      <div className="header-search-wrap">
        <input
          type="text"
          className="search-input"
          placeholder="Search products"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
        />
      </div>

      <div className="header-actions">
        <button
          type="button"
          className="mobile-filter-button"
          onClick={onOpenFilters}
        >
          Filters
        </button>

        <div className="cart-button" aria-label="Cart">
          <span className="cart-icon">🛒</span>
          <span className="cart-badge">{cartCount}</span>
        </div>
      </div>
    </header>
  );
}
