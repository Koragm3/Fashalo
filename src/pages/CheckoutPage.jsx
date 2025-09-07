import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../contexts/CartContext";
import { formatCurrency } from "../utils/money";
import { groupCartItems, cartTotals } from "../utils/cartSelectors";
import "./CheckoutPage.css";
import { PayPalButtons } from "@paypal/react-paypal-js";

/** Inline Klarna block (uses your own backend to create a session) */
function KlarnaBlock({ grouped, total, onSuccess }) {
  const [snippet, setSnippet] = useState("");
  const [error, setError] = useState("");

  // create session when switching to Klarna or when cart changes
  useState(() => {
    (async () => {
      try {
        // Convert to öre (minor units)
        const order_amount = Math.round(total * 100);
        const order_lines = grouped.map((i) => ({
          name: i.name,
          quantity: i.quantity,
          unit_price: Math.round(i.price * 100),
          total_amount: Math.round(i.price * i.quantity * 100),
          total_tax_amount: 0, // set VAT if needed
          type: "physical",
        }));

        const base = import.meta?.env?.VITE_KLARNA_API_URL || process.env.REACT_APP_KLARNA_API_URL || "http://localhost:5174";
        const res = await fetch(`${base}/api/klarna/session`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            order_amount,
            order_lines,
            purchase_country: "SE",
            purchase_currency: "SEK",
            locale: "sv-SE",
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data?.error_messages?.join(", ") || "Klarna session failed");
          setSnippet("");
          return;
        }
        setError("");
        setSnippet(data.html_snippet || "");
      } catch (e) {
        setError(e.message || "Klarna error");
        setSnippet("");
      }
    })();
  }, [grouped, total]);

  // Klarna will redirect to your confirmation URL when done.
  // Optionally, you can listen for confirmation params and call onSuccess there.

  return (
    <div style={{ marginTop: ".75rem" }}>
      {error && <div className="note note--error">{error}</div>}
      {/* eslint-disable-next-line react/no-danger */}
      <div id="klarna-checkout-container" dangerouslySetInnerHTML={{ __html: snippet }} />
    </div>
  );
}

export default function CheckoutPage() {
  const { cart, removeFromCart } = useCart();
  const nav = useNavigate();

  const grouped = useMemo(() => groupCartItems(cart), [cart]);
  const { subtotal, total } = useMemo(() => cartTotals(grouped), [grouped]);

  const [form, setForm] = useState({
    email: "",
    fullName: "",
    phone: "",
    address: "",
    zip: "",
    city: "",
    country: "Sweden",
    payment: "cod", // 'cod' | 'card' | 'paypal' | 'klarna'
  });

  const isCartEmpty = cart.length === 0;

  const canSubmit =
    !isCartEmpty &&
    form.email.includes("@") &&
    form.fullName.trim().length >= 2 &&
    form.address.trim().length >= 5 &&
    form.zip.trim().length >= 3 &&
    form.city.trim().length >= 2;

  // remove all items (your context removes one at a time)
  function clearEntireCart() {
    for (const row of grouped) {
      for (let i = 0; i < row.quantity; i++) removeFromCart(row.id);
    }
  }

  // COD flow
  function placeOrder() {
    if (!canSubmit) return;

    const order = {
      id: `ORD-${Date.now().toString(36).toUpperCase()}`,
      items: grouped.map(({ id, name, price, quantity }) => ({
        id,
        name,
        price,
        qty: quantity,
      })),
      pricing: { subtotal, total },
      customer: form,
      createdAt: new Date().toISOString(),
      status: "created",
      provider: form.payment,
    };

    localStorage.setItem("last_order", JSON.stringify(order));
    clearEntireCart();

    alert(
      `Tack ${form.fullName}! Order ${order.id} skapad. Totalt: ${formatCurrency(
        order.pricing.total
      )}`
    );
    nav("/");
  }

  // PayPal flow
  const totalSEK = Number(total.toFixed(2));

  async function handlePayPalApprove(data, actions) {
    const order = await actions.order.capture();

    const created = {
      id: order.id,
      provider: "paypal",
      status: order.status, // e.g. COMPLETED
      items: grouped.map(({ id, name, price, quantity }) => ({
        id,
        name,
        price,
        qty: quantity,
      })),
      pricing: { subtotal, total },
      customer: form,
      createdAt: new Date().toISOString(),
    };

    localStorage.setItem("last_order", JSON.stringify(created));
    clearEntireCart();
    alert(
      `Tack ${form.fullName || "kund"}! Order ${created.id} skapad. Totalt: ${formatCurrency(
        total
      )}`
    );
    nav("/");
  }

  if (isCartEmpty) {
    return (
      <div className="checkout-wrap">
        <h2 className="checkout-title">Kassan</h2>
        <div className="chk-empty">
          Din kundvagn är tom. <Link to="/products">Till produkterna</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="checkout-wrap">
      <h2 className="checkout-title">Kassan</h2>

      <div className="checkout-layout">
        {/* Left: shipping + payment */}
        <section className="chk-card">
          <h3>Leveransuppgifter</h3>
          <div className="chk-form">
            <input
              className="chk-input"
              placeholder="E-post"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
            <input
              className="chk-input"
              placeholder="Fullständigt namn"
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
            />
            <input
              className="chk-input"
              placeholder="Telefon (valfritt)"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
            <input
              className="chk-input"
              placeholder="Adress"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
            />
            <div className="chk-row2">
              <input
                className="chk-input"
                placeholder="Postnummer"
                value={form.zip}
                onChange={(e) => setForm({ ...form, zip: e.target.value })}
              />
              <input
                className="chk-input"
                placeholder="Ort"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
              />
            </div>
            <input
              className="chk-input"
              placeholder="Land"
              value={form.country}
              onChange={(e) => setForm({ ...form, country: e.target.value })}
            />
          </div>

          <h3 style={{ marginTop: 12 }}>Betalning</h3>
          <div className="chk-payment">
            <label className="chk-radio">
              <input
                type="radio"
                checked={form.payment === "cod"}
                onChange={() => setForm({ ...form, payment: "cod" })}
              />
              Postförskott / Betala vid leverans
            </label>
            <label className="chk-radio">
              <input type="radio" checked={form.payment === "card"} onChange={() => setForm({ ...form, payment: "card" })}/>
              Kort (demo)
            </label>

            {form.payment === "card" && (
              <div className="chk-row2">
                <input className="chk-input" placeholder="Kortnummer (demo)"/>
                <input className="chk-input" placeholder="MM/YY • CVC"/>
              </div>
            )}
            <span className="chk-hint">Betalningar är demovisa just nu.</span>

            <label className="chk-radio">
              <input
                type="radio"
                checked={form.payment === "paypal"}
                onChange={() => setForm({ ...form, payment: "paypal" })}
              />
              PayPal
            </label>

            <label className="chk-radio">
              <input
                type="radio"
                checked={form.payment === "klarna"}
                onChange={() => setForm({ ...form, payment: "klarna" })}
              />
              Klarna
            </label>

            {form.payment === "card" && (
              <div className="chk-row2">
                <input className="chk-input" placeholder="Kortnummer (demo)" />
                <input className="chk-input" placeholder="MM/YY • CVC" />
              </div>
            )}
            <span className="chk-hint">
              Välj betalningsmetod. PayPal fungerar direkt i kassan. Klarna kräver
              ett backend-anrop (sandbox).
            </span>
          </div>

          {/* COD CTA */}
          {form.payment === "cod" && (
            <button
              className="chk-btn btn-premium sticky-cta"
              disabled={!canSubmit}
              onClick={placeOrder}
            >
              Slutför beställning (Postförskott)
            </button>
          )}

          {/* PayPal Buttons */}
          {form.payment === "paypal" && (
            <div style={{ marginTop: ".75rem" }}>
              <PayPalButtons
                style={{ layout: "vertical", shape: "rect" }}
                disabled={!canSubmit}
                forceReRender={[totalSEK]}
                createOrder={(data, actions) => {
                  return actions.order.create({
                    purchase_units: [
                      {
                        amount: {
                          currency_code: "SEK",
                          value: totalSEK.toString(),
                          breakdown: {
                            item_total: {
                              currency_code: "SEK",
                              value: totalSEK.toString(),
                            },
                          },
                        },
                        items: grouped.map((i) => ({
                          name: i.name.slice(0, 127),
                          unit_amount: {
                            currency_code: "SEK",
                            value: i.price.toFixed(2),
                          },
                          quantity: i.quantity.toString(),
                        })),
                      },
                    ],
                    application_context: {
                      shipping_preference: "NO_SHIPPING", // or "SET_PROVIDED_ADDRESS" if you pass shipping to PayPal
                    },
                  });
                }}
                onApprove={handlePayPalApprove}
                onError={(err) =>
                  alert("PayPal error: " + (err?.message || String(err)))
                }
              />
            </div>
          )}

          {/* Klarna embed */}
          {form.payment === "klarna" && (
            <KlarnaBlock
              grouped={grouped}
              total={total}
              onSuccess={(klarnaOrder) => {
                // If you implement client-side confirmation, you can finalize here.
                // For now, Klarna redirects to your confirmation URL set on the server.
              }}
            />
          )}
        </section>

        {/* Right: order summary */}
        <aside className="chk-card">
          <h3>Översikt</h3>
          <ul className="chk-summary-list">
            {grouped.map((i) => (
              <li key={i.id}>
                <span>
                  {i.name} × {i.quantity}
                </span>
                <span>{formatCurrency(i.price * i.quantity)}</span>
              </li>
            ))}
          </ul>
          <div className="chk-row">
            <span>Totalt</span>
            <span>{formatCurrency(total)}</span>
          </div>
          <Link to="/cart" className="chk-back btn-premium">
            ↩ Till kundvagn
          </Link>
        </aside>
      </div>
    </div>
  );
}
