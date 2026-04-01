import ProductCard from "./ProductCard";

export default function ProductGrid({ products, onAddToCart, fallbackImage }) {
  if (products.length === 0) {
    return <div className="empty-state">No products found.</div>;
  }

  return (
    <div className="product-grid">
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          onAddToCart={onAddToCart}
          fallbackImage={fallbackImage}
        />
      ))}
    </div>
  );
}