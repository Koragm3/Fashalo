import { useMemo, useState } from "react";
import { useParams, Link } from "react-router-dom";
import products from "../data/products";
import { useCart } from "../contexts/CartContext";
import "./ProductDetailPage.css";

export default function ProductDetailPage() {
  const { id } = useParams();
  const { cart, addToCart } = useCart();
  const product = products.find((p) => p.id === parseInt(id));

  // Count how many of this product are already in cart (your cart stores duplicates)
  const inCart = useMemo(
    () => cart.filter((i) => i.id === product?.id).length,
    [cart, product]
  );

  // Remaining units you can add (respect stock if provided)
  const maxAddable = useMemo(() => {
    if (!product) return 0;
    if (typeof product.stock !== "number") return Infinity;
    return Math.max(0, product.stock - inCart);
  }, [product, inCart]);

  const [qty, setQty] = useState(1);

  // Clamp qty if stock/cart changes
  useMemo(() => {
    setQty((q) => Math.min(Math.max(1, q), maxAddable || 1));
  }, [maxAddable]);

  if (!product) {
    return (
      <div className="product-detail-page">
        <p>Product not found.</p>
        <Link to="/products">← Back to Products</Link>
      </div>
    );
  }

  function inc() {
    if (maxAddable === Infinity) return setQty((q) => q + 1);
    setQty((q) => Math.min(q + 1, maxAddable));
  }
  function dec() {
    setQty((q) => Math.max(1, q - 1));
  }

  function addSelectedToCart() {
    if (maxAddable <= 0) return;
    for (let i = 0; i < qty; i++) addToCart(product); // your API adds one unit per call
  }

  const outOfStock = typeof product.stock === "number" && product.stock <= 0;

  return (
    <div className="product-detail-page">
      <div className="product-detail-container">
        <div className="detail-image-wrapper">
          <img src={product.image} alt={product.name} className="detail-image" />
        </div>

        <div className="detail-info">
          <h2>{product.name}</h2>

          <p className="brand-category">
            <strong>Brand:</strong> {product.brand} <br />
            <strong>Category:</strong> {product.category}
          </p>

          <div className="rating1">
            <p className="rating">⭐ {product.rating}</p>
            <div className="reviews"> ({product.reviews} reviews)</div>
                  
          </div>
          <p className="price">${product.price.toFixed(2)}</p>
          <p className="description">{product.description}</p>

          <p className={`stock ${product.stock > 0 ? "in" : "out"}`}>
            {product.stock > 0 ? "In Stock" : "Out of Stock"}
          </p>

          {/* Quantity + Add */}
          <div className="qty-block">
            <div className="qty-control" aria-label="Välj antal">
              <button
                className="btn-qty"
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                disabled={qty <= 1}
              >
                −
              </button>
              <span className="qty-value">{qty}</span>
              <button
                className="btn-qty"
                type="button"
                onClick={() => setQty((q) => q + 1)}
              >
                +
              </button>
            </div>

            <button
              className="add-button"
              type="button"
              onClick={() => {
                // If qty === 1 → quick add one
                // If qty > 1 → add that many
                for (let i = 0; i < qty; i++) {
                  addToCart(product);
                }
                // Reset back to 1 for the next quick add
                setQty(1);
              }}
            >
              {qty === 1 ? "Add to Cart" : `Add to Cart`}
            </button>
          </div>


          {/* Small availability hint */}
          <div className="qty-hint">
            {typeof product.stock === "number" ? (
              <>
                In cart: <strong>{inCart}</strong> • Available to add:{" "}
                <strong>{Math.max(0, maxAddable)}</strong> / Stock: <strong>{product.stock}</strong>
              </>
            ) : (
              <>Unlimited stock</>
            )}
          </div>

          <Link to="/products" className="back-link">← Back to Products</Link>
        </div>
      </div>
    </div>
  );
}
