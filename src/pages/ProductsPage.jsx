import { useState } from "react";
import { useCart } from "../contexts/CartContext";
import { Link } from "react-router-dom";
import { formatCurrency } from "../utils/money";
import products from "../data/products";
import "./ProductsPage.css";

export default function ProductsPage() {
  const { addToCart } = useCart();
  const [searchTerm, setSearchTerm] = useState("");

  const filteredProducts = products.filter((product) =>
    product.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="products-page">
      {/* Search bar */}
      <div className="search-bar-container">
        <input
          type="text"
          placeholder="Search products..."
          className="search-input"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {/* Product grid */}
      <div className="products-container">
        {filteredProducts.length > 0 ? (
          filteredProducts.map((product) => (
            <div className="product-card" key={product.id}>
              <Link to={`/products/${product.id}`} className="product-link">
                <div className="product-thumb">
                  <img
                    className="product-image"
                    src={product.image}
                    alt={product.name}
                  />
                </div>
                
                <h3 className="product-name">{product.name}</h3>
                <div className="product-rating">
                  <p className="rating">⭐ {product.rating}</p>
                  <div className="reviews"> ({product.reviews} reviews)</div>
                  
                </div>
                
              </Link>

              <div className="product-details">
                <p className="product-price">{formatCurrency(product.price)}</p>
                <button
                  className="add-to-cart-button"
                  onClick={() => addToCart(product)}
                >
                  Add to Cart
                </button>
              </div>
            </div>
          ))
        ) : (
          <p className="no-results">No products match your search.</p>
        )}
      </div>
    </div>
  );
}
