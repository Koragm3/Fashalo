import { useMemo } from "react";
import { Link } from "react-router-dom";
import { useCart } from "../contexts/CartContext";
import { groupCartItems, cartTotals } from "../utils/cartSelectors";
import { formatCurrency } from "../utils/money";
import "./CartPage.css";

export default function CartPage() {
  const { cart, addToCart, removeFromCart } = useCart();

  const grouped = useMemo(() => groupCartItems(cart), [cart]);
  const { total } = useMemo(() => cartTotals(grouped), [grouped]);

  if (cart.length === 0) {
    return (
      <div className="cart-wrap">
        <h2>Kundvagn</h2>
        <div className="cart-empty">Din kundvagn är tom.</div>
        <Link to="/"><button className="btn">Till startsidan</button></Link>
      </div>
    );
  }

  // Remove entire group of items
  const removeAllOfItem = (id, quantity) => {
    for (let i = 0; i < quantity; i++) {
      removeFromCart(id);
    }
  };

  return (
    <div className="cart-wrap">
      <h2>Kundvagn</h2>

      {grouped.map((item) => {
        const reachedStock =
          typeof item.stock === "number" ? item.quantity >= item.stock : false;

        return (
          <div className="cart-line" key={item.id}>
            <div className="cart-line-main">
              <div className="cart-title">{item.name}</div>
              <div className="cart-meta">
                {formatCurrency(item.price)}
                {item.brand ? ` • ${item.brand}` : ""}
                {item.category ? ` • ${item.category}` : ""}
              </div>

              {typeof item.stock === "number" && (
                <div className={item.stock === 0 ? "stock stock--out" : "stock"}>
                  {item.stock === 0 ? "Slut i lager" : `I lager: ${item.stock}`}
                </div>
              )}

              <div className="qty">
                <button
                  className="btn-qty"
                  aria-label="Minska antal"
                  onClick={() => removeFromCart(item.id)}
                  disabled={item.quantity <= 0}
                >
                  −
                </button>
                <span>{item.quantity}</span>
                <button
                  className="btn-qty"
                  aria-label="Öka antal"
                  onClick={() => addToCart(item)}
                  disabled={reachedStock}
                  title={reachedStock ? "Max enligt lager" : "Lägg till en till"}
                >
                  +
                </button>

                {/* Trash button to remove all */}
                <button
                  className=" btn-trash"
                  aria-label="Ta bort alla"
                  title="Ta bort alla"
                  onClick={() => removeAllOfItem(item.id, item.quantity)}
                >
                  <i class="fa-solid fa-trash"></i>
                </button>
              </div>
            </div>

            <div className="cart-line-price">
              {formatCurrency(item.price * item.quantity)}
            </div>
          </div>
        );
      })}

      <div className="cart-summary">
        <div className="row">
          <strong>Totalt</strong>
          <strong>{formatCurrency(total)}</strong>
        </div>
        <Link to="/checkout">
          <button className="btn btn--primary">Gå till kassan</button>
        </Link>
      </div>
    </div>
  );
}
