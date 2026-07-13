import { Link } from "react-router-dom";
import { useCart } from "./CartContext.jsx";

export default function ProductCard({ product }) {
  const { addItem } = useCart();
  const hasDiscount = product.discountPercentage > 0;
  const finalPrice = hasDiscount
    ? (product.price * (1 - product.discountPercentage / 100)).toFixed(2)
    : product.price.toFixed(2);

  return (
    <div className="product-card">
      <Link to={`/product/${product.id}`} className="product-card-image">
        <img src={product.thumbnail} alt={product.title} loading="lazy" />
        {hasDiscount && (
          <span className="product-card-tag">-{Math.round(product.discountPercentage)}%</span>
        )}
      </Link>
      <div className="product-card-body">
        <div className="product-card-info">
          <span className="product-card-category">{product.category}</span>
          <Link to={`/product/${product.id}`}>
            <h3 className="product-card-title">{product.title}</h3>
          </Link>
          <div className="product-card-price-row">
            <span className="product-card-price">${finalPrice}</span>
            {hasDiscount && <span className="product-card-price-old">${product.price.toFixed(2)}</span>}
          </div>
        </div>
        <button className="btn btn-brass product-card-btn" onClick={() => addItem(product, 1)}>
        Add to cart
        </button>
      </div>
    </div>
  );
}