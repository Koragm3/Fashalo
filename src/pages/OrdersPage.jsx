import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useCart } from "../contexts/CartContext";
import { formatCurrency } from "../utils/money";
import "./OrdersPage.css";

/**
 * Orders are stored in localStorage under "orders" (array).
 * We also migrate a single "last_order" into that array if present.
 * Each order shape (based on your checkout):
 * {
 *   id, provider, status, items: [{ id, name, price, qty }],
 *   pricing: { subtotal, total }, customer, createdAt
 * }
 */

export default function OrdersPage() {
  const { addToCart } = useCart();
  const [orders, setOrders] = useState([]);

  // Load + migrate from localStorage
  useEffect(() => {
    const raw = localStorage.getItem("orders");
    let arr = [];
    try { arr = raw ? JSON.parse(raw) : []; } catch {}
    // migrate last_order if not included
    const lastRaw = localStorage.getItem("last_order");
    if (lastRaw) {
      try {
        const last = JSON.parse(lastRaw);
        const already = arr.some(o => o.id === last.id);
        if (!already && last?.id) {
          arr = [last, ...arr];
          localStorage.setItem("orders", JSON.stringify(arr));
          // keep last_order as a shortcut, or remove it:
          // localStorage.removeItem("last_order");
        }
      } catch {}
    }
    setOrders(arr);
  }, []);

  const hasOrders = orders && orders.length > 0;

  function reorder(order) {
    // add each item back to cart qty times
    for (const it of order.items || []) {
      for (let i = 0; i < (it.qty || 1); i++) {
        // Minimal product shape expected by your CartContext addToCart
        addToCart({
          id: it.id,
          name: it.name,
          price: it.price,
          // optionally include image/brand/category if you have them on your product list
        });
      }
    }
    alert("Items added to cart.");
  }

  return (
    <div className="orders-wrap">
      <div className="orders-header">
        <h2>Mina beställningar</h2>
        <Link to="/products" className="btn btn--ghost">Fortsätt handla</Link>
      </div>

      {!hasOrders && (
        <div className="orders-empty">
          Du har inga beställningar ännu.
          <div style={{ marginTop: ".6rem" }}>
            <Link to="/products" className="btn btn--primary">Utforska produkter</Link>
          </div>
        </div>
      )}

      {hasOrders && (
        <div className="orders-list">
          {orders.map((o) => (
            <OrderRow key={o.id} order={o} onReorder={() => reorder(o)} />
          ))}
        </div>
      )}
    </div>
  );
}

function OrderRow({ order, onReorder }) {
  const [open, setOpen] = useState(false);

  const dateLabel = useMemo(() => {
    if (!order?.createdAt) return "—";
    const d = new Date(order.createdAt);
    return d.toLocaleString("sv-SE", {
      year: "numeric",
      month: "short",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  }, [order?.createdAt]);

  return (
    <div className="order-card">
      <div className="order-line">
        <div className="order-meta">
          <div className="order-id">#{order.id}</div>
          <div className="order-sub">
            <span>{dateLabel}</span>
            <span className={`badge ${order.status?.toLowerCase() || "created"}`}>
              {order.status || "Created"}
            </span>
            {order.provider && <span className="muted">• {order.provider}</span>}
          </div>
        </div>

        <div className="order-price">
          {formatCurrency(order?.pricing?.total || 0)}
        </div>

        <div className="order-actions">
          <button className="btn btn--ghost" onClick={() => setOpen(s => !s)}>
            {open ? "Dölj" : "Detaljer"}
          </button>
          <button className="btn btn--primary" onClick={onReorder}>
            Beställ igen
          </button>
        </div>
      </div>

      {open && (
        <div className="order-details">
          <ul className="order-items">
            {(order.items || []).map((it, idx) => (
              <li key={idx}>
                <span className="truncate">{it.name} × {it.qty}</span>
                <span>{formatCurrency((it.price || 0) * (it.qty || 1))}</span>
              </li>
            ))}
          </ul>

          <div className="order-totals">
            <div><span>Subtotal</span><span>{formatCurrency(order?.pricing?.subtotal || 0)}</span></div>
            <div className="em"><span>Totalt</span><span>{formatCurrency(order?.pricing?.total || 0)}</span></div>
          </div>

          {order.customer && (
            <div className="order-customer">
              <div className="label">Leverans</div>
              <div className="addr">
                <div>{order.customer.fullName || order.customer.name || "—"}</div>
                <div>{order.customer.address || ""}</div>
                <div>{order.customer.zip || ""} {order.customer.city || ""}</div>
                <div>{order.customer.country || ""}</div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
