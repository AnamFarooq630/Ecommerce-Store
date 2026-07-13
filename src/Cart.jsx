import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "./CartContext.jsx";

export default function Cart() {
  const { items, updateQuantity, removeItem } = useCart();
  const navigate = useNavigate();
  const [selectedIds, setSelectedIds] = useState([]);

  useEffect(() => {
    setSelectedIds((prev) => {
      const validIds = items.map((i) => i.id);
      const stillValid = prev.filter((id) => validIds.includes(id));
      const newIds = validIds.filter((id) => !prev.includes(id) && !stillValid.includes(id));
      return [...stillValid, ...newIds];
    });
  }, [items]);

  if (items.length === 0) {
    return (
      <div className="container cart-empty">
        <h2>Your cart is empty</h2>
        <p>Nothing on the shelf yet — go find something worth keeping.</p>
        <Link to="/" className="btn btn-brass">
          Browse products
        </Link>
      </div>
    );
  }

  const allSelected = selectedIds.length === items.length;
  const selectedItems = items.filter((i) => selectedIds.includes(i.id));
  const selectedSubtotal = selectedItems.reduce((sum, i) => sum + i.price * i.quantity, 0);

  function toggleItem(id) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  }

  function toggleAll() {
    setSelectedIds(allSelected ? [] : items.map((i) => i.id));
  }

  function goToCheckout() {
    navigate("/checkout", { state: { selectedIds } });
  }

  return (
    <div className="container cart-page">
      <h1 className="cart-heading">Your cart</h1>
      <div className="cart-grid">
        <div className="cart-items">
          <label className="cart-select-all">
            <input type="checkbox" checked={allSelected} onChange={toggleAll} />
            <span>Select all ({items.length})</span>
          </label>

          {items.map((item) => (
            <div className="cart-item" key={item.id}>
              <input
                type="checkbox"
                className="cart-item-checkbox"
                checked={selectedIds.includes(item.id)}
                onChange={() => toggleItem(item.id)}
              />
              <img src={item.thumbnail} alt={item.title} />
              <div className="cart-item-info">
                <Link to={`/product/${item.id}`}>
                  <h3>{item.title}</h3>
                </Link>
                <span className="cart-item-price">${item.price.toFixed(2)}</span>
              </div>
              <div className="quantity-stepper">
                <button onClick={() => updateQuantity(item.id, item.quantity - 1)}>−</button>
                <span>{item.quantity}</span>
                <button onClick={() => updateQuantity(item.id, item.quantity + 1)}>+</button>
              </div>
              <span className="cart-item-total">${(item.price * item.quantity).toFixed(2)}</span>
              <button className="cart-item-remove" onClick={() => removeItem(item.id)}>
                Remove
              </button>
            </div>
          ))}
        </div>

        <div className="cart-summary">
          <h3>Order summary</h3>
          <div className="summary-row">
            <span>Selected items</span>
            <span>{selectedItems.length}</span>
          </div>
          <div className="summary-row">
            <span>Subtotal</span>
            <span>${selectedSubtotal.toFixed(2)}</span>
          </div>
          <div className="summary-row">
            <span>Shipping</span>
            <span>Free</span>
          </div>
          <div className="summary-row summary-total">
            <span>Total</span>
            <span>${selectedSubtotal.toFixed(2)}</span>
          </div>
          <button
            className="btn btn-brass checkout-btn"
            onClick={goToCheckout}
            disabled={selectedItems.length === 0}
          >
            {selectedItems.length === 0
              ? "Select items to checkout"
              : `Checkout (${selectedItems.length})`}
          </button>
        </div>
      </div>
    </div>
  );
}