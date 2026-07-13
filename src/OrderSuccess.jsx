import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

export default function OrderSuccess() {
  const [order, setOrder] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const stored = localStorage.getItem("mercato_last_order");
    if (!stored) {
      navigate("/");
      return;
    }
    setOrder(JSON.parse(stored));
  }, [navigate]);

  if (!order) return null;

  return (
    <div className="container order-success">
      <div className="order-success-badge">✓</div>
      <h1>Order placed</h1>
      <p className="order-success-sub">
        Order <strong>{order.orderNumber}</strong> is confirmed. A receipt has been sent to your email.
      </p>
      <div className="order-success-total">Total paid: ${order.total.toFixed(2)}</div>
      <Link to="/" className="btn btn-brass">
        Continue shopping
      </Link>
    </div>
  );
}