import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { fetchProductById } from "./api.js";
import { useCart } from "./CartContext.jsx";

export default function ProductDetails() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [activeImage, setActiveImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [added, setAdded] = useState(false);
  const { addItem } = useCart();

  useEffect(() => {
    setLoading(true);
    setAdded(false);
    fetchProductById(id)
      .then((data) => {
        setProduct(data);
        setActiveImage(0);
        setQuantity(1);
      })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <p className="state-message">Loading product…</p>;
  if (!product) return <p className="state-message error">Product not found.</p>;

  const finalPrice =
    product.discountPercentage > 0
      ? (product.price * (1 - product.discountPercentage / 100)).toFixed(2)
      : product.price.toFixed(2);

  function handleAdd() {
    addItem(product, quantity);
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  }

  return (
    <div className="container product-details">
     <Link to="/" className="back-link">
  Back to shop
       </Link>
      <div className="product-details-grid">
        <div className="product-gallery">
          <div className="product-gallery-main">
            <img src={product.images?.[activeImage] || product.thumbnail} alt={product.title} />
          </div>
          {product.images?.length > 1 && (
            <div className="product-gallery-thumbs">
              {product.images.slice(0, 6).map((img, i) => (
                <button
                  key={img}
                  className={i === activeImage ? "active" : ""}
                  onClick={() => setActiveImage(i)}
                >
                  <img src={img} alt="" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="product-info">
          <span className="product-card-category">{product.category}</span>
          <h1 className="product-title">{product.title}</h1>
          <p className="product-brand">{product.brand}</p>

          <div className="product-price-row">
            <span className="product-price">${finalPrice}</span>
            {product.discountPercentage > 0 && (
              <span className="product-price-old">${product.price.toFixed(2)}</span>
            )}
            {product.discountPercentage > 0 && (
              <span className="product-discount">Save {Math.round(product.discountPercentage)}%</span>
            )}
          </div>

          <p className="product-rating">★ {product.rating} rating · {product.stock} in stock</p>

          <p className="product-description">{product.description}</p>

          <div className="quantity-row">
            <span>Quantity</span>
            <div className="quantity-stepper">
              <button onClick={() => setQuantity((q) => Math.max(1, q - 1))}>−</button>
              <span>{quantity}</span>
              <button onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}>+</button>
            </div>
          </div>

          <button className="btn btn-brass product-add-btn" onClick={handleAdd} disabled={product.stock === 0}>
            {product.stock === 0 ? "Out of stock" : added ? "Added ✓" : "Add to cart"}
          </button>

          <div className="product-meta">
            <div>
              <strong>Warranty</strong>
              <span>{product.warrantyInformation || "Standard warranty"}</span>
            </div>
            <div>
              <strong>Shipping</strong>
              <span>{product.shippingInformation || "Ships in 3–5 business days"}</span>
            </div>
            <div>
              <strong>Returns</strong>
              <span>{product.returnPolicy || "30-day return policy"}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}