import { useState } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { useCart } from "./CartContext.jsx";

const initialForm = {
  fullName: "",
  email: "",
  address: "",
  city: "",
  postalCode: "",
  country: "",
  cardNumber: "",
  expiry: "",
  cvc: ""
};

export default function Checkout() {
  const { items, removeItems } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const selectedIds = location.state?.selectedIds;
  const checkoutItems = selectedIds ? items.filter((i) => selectedIds.includes(i.id)) : items;
  const checkoutSubtotal = checkoutItems.reduce((sum, i) => sum + i.price * i.quantity, 0);

  if (items.length === 0) {
    navigate("/cart");
    return null;
  }

  if (checkoutItems.length === 0) {
    return (
      <div className="container cart-empty">
        <h2>No items selected</h2>
        <p>Go back to your cart and select at least one product to checkout.</p>
        <Link to="/cart" className="btn btn-brass">
          Back to cart
        </Link>
      </div>
    );
  }

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function validate() {
    const next = {};
    if (!form.fullName.trim()) next.fullName = "Required";
    if (!/^\S+@\S+\.\S+$/.test(form.email)) next.email = "Enter a valid email";
    if (!form.address.trim()) next.address = "Required";
    if (!form.city.trim()) next.city = "Required";
    if (!form.postalCode.trim()) next.postalCode = "Required";
    if (!form.country.trim()) next.country = "Required";
    if (!/^\d{13,19}$/.test(form.cardNumber.replace(/\s/g, ""))) next.cardNumber = "Enter a valid card number";
    if (!/^\d{2}\/\d{2}$/.test(form.expiry)) next.expiry = "MM/YY";
    if (!/^\d{3,4}$/.test(form.cvc)) next.cvc = "Enter a valid CVC";
    return next;
  }

  function handleSubmit(e) {
    e.preventDefault();
    const validation = validate();
    setErrors(validation);
    if (Object.keys(validation).length > 0) return;

    setSubmitting(true);
    const orderNumber = `MRC-${Date.now().toString().slice(-8)}`;
    setTimeout(() => {
      localStorage.setItem(
        "mercato_last_order",
        JSON.stringify({
          orderNumber,
          total: checkoutSubtotal,
          items: checkoutItems,
          placedAt: new Date().toISOString()
        })
      );
      removeItems(checkoutItems.map((i) => i.id));
      navigate("/order-success");
    }, 900);
  }

  return (
    <div className="container checkout-page">
      <h1 className="cart-heading">Checkout</h1>
      <div className="checkout-grid">
        <form className="checkout-form" onSubmit={handleSubmit} noValidate>
          <h3>Shipping details</h3>
          <div className="form-row">
            <label>
              Full name
              <input name="fullName" value={form.fullName} onChange={handleChange} />
              {errors.fullName && <span className="field-error">{errors.fullName}</span>}
            </label>
            <label>
              Email
              <input name="email" value={form.email} onChange={handleChange} />
              {errors.email && <span className="field-error">{errors.email}</span>}
            </label>
          </div>
          <label>
            Address
            <input name="address" value={form.address} onChange={handleChange} />
            {errors.address && <span className="field-error">{errors.address}</span>}
          </label>
          <div className="form-row">
            <label>
              City
              <input name="city" value={form.city} onChange={handleChange} />
              {errors.city && <span className="field-error">{errors.city}</span>}
            </label>
            <label>
              Postal code
              <input name="postalCode" value={form.postalCode} onChange={handleChange} />
              {errors.postalCode && <span className="field-error">{errors.postalCode}</span>}
            </label>
          </div>
          <label>
            Country
            <input name="country" value={form.country} onChange={handleChange} />
            {errors.country && <span className="field-error">{errors.country}</span>}
          </label>

          <h3>Payment</h3>
          <label>
            Card number
            <input name="cardNumber" placeholder="4242 4242 4242 4242" value={form.cardNumber} onChange={handleChange} />
            {errors.cardNumber && <span className="field-error">{errors.cardNumber}</span>}
          </label>
          <div className="form-row">
            <label>
              Expiry
              <input name="expiry" placeholder="MM/YY" value={form.expiry} onChange={handleChange} />
              {errors.expiry && <span className="field-error">{errors.expiry}</span>}
            </label>
            <label>
              CVC
              <input name="cvc" placeholder="123" value={form.cvc} onChange={handleChange} />
              {errors.cvc && <span className="field-error">{errors.cvc}</span>}
            </label>
          </div>

          <button className="btn btn-brass checkout-submit" disabled={submitting}>
            {submitting ? "Placing order…" : `Place order — $${checkoutSubtotal.toFixed(2)}`}
          </button>
        </form>

        <div className="cart-summary checkout-summary">
          <h3>Order summary</h3>
          {checkoutItems.map((item) => (
            <div className="summary-row" key={item.id}>
              <span>
                {item.title} × {item.quantity}
              </span>
              <span>${(item.price * item.quantity).toFixed(2)}</span>
            </div>
          ))}
          <div className="summary-row summary-total">
            <span>Total</span>
            <span>${checkoutSubtotal.toFixed(2)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}