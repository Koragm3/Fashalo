import { Link } from 'react-router-dom'; // ✅ import this
import products from '../data/products';
import { useCart } from '../contexts/CartContext';
import { useState } from 'react';
import './ProductsPage.css';

export default function ProductsPage() {
  const { addToCart } = useCart();
  const [searchTerm, setSearchTerm] = useState('');

  const filteredProducts = products.filter(product =>
    product.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div>
      <div className="search-bar-container">
        <input
          type="text"
          placeholder="Search products..."
          className="search-input"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="products-container">
        {filteredProducts.length > 0 ? (
          filteredProducts.map((product) => (
            <div className="product-card" key={product.id}>
              {/* ✅ Wrap image and name in Link */}
              <Link to={`/products/${product.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                <img className="product-image" src={product.image} alt={product.name} width="200" height="200" />
                <h3 className="product-name">{product.name}</h3>
              </Link>

              <div className="product-details">
                <p className="product-price">${product.price.toFixed(2)}</p>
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
          <p style={{ padding: '2rem' }}>No products match your search.</p>
        )}
      </div>
    </div>
  );
}
