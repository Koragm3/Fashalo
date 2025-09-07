import { useEffect, useMemo, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import supabase from "../supabase";
import "./ProfilePage.css";

export default function ProfilePage() {
  const nav = useNavigate();
  const { user, signOut } = useAuth();

  // Keep hooks unconditionally declared
  const uid = user?.id || null;

  // UI state
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);

  // Form state
  const [form, setForm] = useState({
    first_name: "",
    last_name: "",
    phone: "",
    address: "",
    city: "",
    zip: "",
  });

  // Redirect effect — runs even if user is null (that’s fine)
  useEffect(() => {
    if (!user) nav("/signin");
  }, [user, nav]);

  // Load profile (if we have a uid). Do not conditionally declare the effect itself.
  useEffect(() => {
    let isMounted = true;

    async function load() {
      // If there is no uid (because user is not ready), just stop loading
      if (!uid) {
        if (isMounted) setLoading(false);
        return;
      }
      setLoading(true);
      setError(null);
      try {
        const { data, error } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", uid)
          .single();

        // PGRST116 = no rows; that's fine (will upsert on save)
        if (error && error.code !== "PGRST116") throw error;

        if (isMounted && data) {
          setForm({
            first_name: data.first_name ?? "",
            last_name: data.last_name ?? "",
            phone: data.phone ?? "",
            address: data.address ?? "",
            city: data.city ?? "",
            zip: data.zip ?? "",
          });
        }
      } catch (e) {
        if (isMounted) setError(e.message || "Failed to load profile.");
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    load();
    return () => {
      isMounted = false;
    };
  }, [uid]);

  const canSave = useMemo(() => {
    return (
      (form.first_name?.trim().length || 0) >= 2 &&
      (form.city?.trim().length || 0) >= 2
    );
  }, [form.first_name, form.city]);

  async function save() {
    if (!uid) return;
    setSaving(true);
    setMessage(null);
    setError(null);

    try {
      const payload = {
        id: uid, // IMPORTANT: must match auth.uid() for RLS
        first_name: form.first_name?.trim() || "",
        last_name: form.last_name?.trim() || "",
        phone: form.phone?.trim() || "",
        address: form.address?.trim() || "",
        city: form.city?.trim() || "",
        zip: form.zip?.trim() || "",
        updated_at: new Date().toISOString(),
      };

      const { data, error } = await supabase
        .from("profiles")
        .upsert(payload)
        .select()
        .single();

      if (error) throw error;

      setMessage("Profile saved.");
      if (data) {
        setForm({
          first_name: data.first_name ?? "",
          last_name: data.last_name ?? "",
          phone: data.phone ?? "",
          address: data.address ?? "",
          city: data.city ?? "",
          zip: data.zip ?? "",
        });
      }
    } catch (e) {
      setError(e.message || "Failed to save profile.");
    } finally {
      setSaving(false);
    }
  }

  // Render — safe to early return now that all hooks are declared
  if (!user) {
    // brief fallback while redirecting
    return <div className="profile-wrap"><div className="note">Redirecting…</div></div>;
  }

  return (
    <div className="profile-wrap">
      <div className="profile-header">
        <h2>My Profile</h2>
        <div className="profile-actions">
          <Link className="btn" to="/orders">Orders</Link>
          <button className="btn btn--muted" onClick={signOut}>Sign out</button>
        </div>
      </div>

      <div className="profile-grid">
        {/* Account */}
        <section className="card">
          <h3>Account</h3>

          <div className="field">
            <label>Email</label>
            <input className="input" value={user.email} disabled />
          </div>

          <div className="row2">
            <div className="field">
              <label>First name</label>
              <input
                className="input"
                placeholder="First name"
                value={form.first_name}
                onChange={(e) => setForm({ ...form, first_name: e.target.value })}
                disabled={loading || saving}
              />
            </div>
            <div className="field">
              <label>Last name</label>
              <input
                className="input"
                placeholder="Last name"
                value={form.last_name}
                onChange={(e) => setForm({ ...form, last_name: e.target.value })}
                disabled={loading || saving}
              />
            </div>
          </div>

          <div className="field">
            <label>Phone</label>
            <input
              className="input"
              placeholder="+46 ..."
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              disabled={loading || saving}
            />
          </div>
        </section>

        {/* Address */}
        <section className="card">
          <h3>Shipping address</h3>

          <div className="field">
            <label>Address</label>
            <input
              className="input"
              placeholder="Street, number"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              disabled={loading || saving}
            />
          </div>

          <div className="row2">
            <div className="field">
              <label>City</label>
              <input
                className="input"
                placeholder="City"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                disabled={loading || saving}
              />
            </div>

            <div className="field">
              <label>Postcode</label>
              <input
                className="input"
                placeholder="ZIP / Postnummer"
                value={form.zip}
                onChange={(e) => setForm({ ...form, zip: e.target.value })}
                disabled={loading || saving}
              />
            </div>
          </div>
        </section>
      </div>

      <div className="profile-footer">
        {loading && <div className="note">Loading profile…</div>}
        {error && <div className="note note--error">{error}</div>}
        {message && <div className="note note--ok">{message}</div>}

        <button
          className="btn btn--primary"
          disabled={!canSave || saving || loading}
          onClick={save}
        >
          {saving ? "Saving…" : "Save changes"}
        </button>
      </div>
    </div>
  );
}
