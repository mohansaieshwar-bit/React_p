import { memo } from "react";

function ProductCard({ product, onAddToCart, fallbackImage }) {
  return (
    <article className="product-card">
      <img
        className="product-image"
        src={product.image || fallbackImage}
        alt={product.title}
        onError={(e) => {
          e.currentTarget.src = fallbackImage;
        }}
      />

      <h3 className="product-title">{product.title}</h3>

      <div className="product-meta">
        <span className="body-large-text product-price">
          ${product.price.toFixed(2)}
        </span>
        <span className="body-text product-rating">⭐ {product.rating}</span>
      </div>

      <button
        type="button"
        className="primary-button"
        onClick={() => onAddToCart(product)}
      >
        Add to Cart
      </button>
    </article>
  );
}

export default memo(ProductCard);