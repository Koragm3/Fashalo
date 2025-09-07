import { Link, NavLink } from "react-router-dom";
import { useCart } from "../contexts/CartContext";
import { useAuth } from "../contexts/AuthContext";
import { useRef, useEffect, useState, useMemo } from "react";
import "./Navbar.css";

export default function Navbar() {
  const { cart } = useCart();
  const { user, profile, signOut } = useAuth(); // ← get profile

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Build a friendly display name
  const displayName = useMemo(() => {
    const fromProfile = profile?.first_name;
    const fromMeta = user?.user_metadata?.first_name;
    const fromEmail = user?.email ? user.email.split("@")[0] : "";
    // Capitalize first letter nicely
    const cap = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : "");
    return cap(fromProfile || fromMeta || fromEmail || "User");
  }, [profile?.first_name, user?.user_metadata?.first_name, user?.email]);

  // close dropdown on outside click / Esc
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    const handleEsc = (e) => {
      if (e.key === "Escape") {
        setDropdownOpen(false);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, []);

  const cartCount = cart.length;

  return (
    <nav className="navbar" role="navigation" aria-label="Main">
      <div className="navbar-container">
        <Link to="/" className="navbar-logo" aria-label="Fashalo home">
          Fashalo
        </Link>

        <button
          className="menu-toggle"
          aria-label="Toggle menu"
          aria-expanded={mobileMenuOpen}
          aria-controls="primary-nav"
          onClick={() => setMobileMenuOpen((s) => !s)}
        >
          <span className="menu-icon" />
        </button>

        <div
          id="primary-nav"
          className={`navbar-links ${mobileMenuOpen ? "active" : ""}`}
        >
          <NavLink to="/" onClick={() => setMobileMenuOpen(false)}>Home</NavLink>
          <NavLink to="/products" onClick={() => setMobileMenuOpen(false)}>Products</NavLink>

          <NavLink to="/cart" className="cart-link" onClick={() => setMobileMenuOpen(false)}>
            <i className="fa-solid fa-cart-shopping" aria-hidden="true" />
            <span className="sr-only">Cart</span>
            {cartCount > 0 && (
              <span className="cart-badge" aria-label={`${cartCount} items in cart`}>{cartCount}</span>
            )}
          </NavLink>

          {user ? (
            <div className="user-menu" ref={dropdownRef}>
              <button
                className="user-menu-toggle"
                aria-expanded={dropdownOpen}
                aria-haspopup="menu"
                onClick={() => setDropdownOpen((o) => !o)}
              >
                <span className="navbar-user">Hello! {displayName}</span>
                <span className="chevron" aria-hidden="true">▾</span>
              </button>

              {dropdownOpen && (
                <div className="user-dropdown" role="menu">
                  <Link to="/profile" role="menuitem" onClick={() => setDropdownOpen(false)}>My Profile</Link>
                  <Link to="/orders" role="menuitem" onClick={() => setDropdownOpen(false)}>Orders</Link>
                  <button role="menuitem" onClick={signOut}>Sign Out</button>
                </div>
              )}
            </div>
          ) : (
            <>
              <NavLink to="/signin" onClick={() => setMobileMenuOpen(false)}>Sign In</NavLink>
              <NavLink to="/signup" onClick={() => setMobileMenuOpen(false)}>Sign Up</NavLink>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
