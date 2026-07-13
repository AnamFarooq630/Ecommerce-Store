import { Link, NavLink } from "react-router-dom";
import { useCart } from "./CartContext.jsx";

export default function Navbar() {
  const { totalItems } = useCart();

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="navbar-brand">
          Cartify
        </Link>
        <nav className="navbar-links">
          <NavLink to="/" end className={({ isActive }) => (isActive ? "active" : "")}>
            Shop
          </NavLink>
        </nav>
        <Link to="/cart" className="navbar-cart">
          <span>Cart</span>
          <span className="navbar-cart-count">{totalItems}</span>
        </Link>
      </div>
    </header>
  );
}