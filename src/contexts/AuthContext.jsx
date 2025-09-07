// src/contexts/AuthContext.jsx
import { createContext, useContext, useEffect, useState } from "react";
import supabase from "../supabase"; // make sure supabase.js exports default

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);

  // Load session on mount + subscribe to auth changes
  useEffect(() => {
    (async () => {
      const { data: { session } } = await supabase.auth.getSession();
      setUser(session?.user || null);
    })();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user || null);
    });

    return () => subscription.unsubscribe();
  }, []);

  // Ensure a profiles row exists after login (fallback if DB trigger didn't run)
  useEffect(() => {
    if (!user?.id) { setProfile(null); return; }

    let cancelled = false;
    (async () => {
      // Load profile (no error if missing)
      const { data: p, error: selErr } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .maybeSingle();

      if (selErr) {
        console.error("Error loading profile:", selErr.message);
      }

      if (!p) {
        // Create a minimal row using user metadata (RLS ok: id === auth.uid())
        const md = user.user_metadata || {};
        const { error: insErr } = await supabase.from("profiles").insert({
          id: user.id,
          first_name: md.first_name ?? "",
          last_name:  md.last_name ?? "",
          phone:      md.phone ?? "",
          address:    md.address ?? "",
          city:       "",
          zip:        "",
          updated_at: new Date().toISOString(),
        });
        if (insErr) {
          // If RLS/policy mis-match, you'll see it here
          console.error("Error creating profile row:", insErr.message);
        } else {
          // Fetch the fresh row
          const { data: p2 } = await supabase
            .from("profiles")
            .select("*")
            .eq("id", user.id)
            .single();
          if (!cancelled) setProfile(p2 || null);
          return;
        }
      }

      if (!cancelled) setProfile(p || null);
    })();

    return () => { cancelled = true; };
  }, [user?.id]); // re-run when user changes

  // ---- Auth API ----

  // Sign in (password)
  const signIn = async (email, password) => {
    return await supabase.auth.signInWithPassword({ email, password });
  };

  // Sign up — pass profile fields as user metadata; DO NOT touch public.profiles here
  const signUp = async (...args) => {
  // Normalize arguments
  let email, password, firstName, lastName, phone, address;

  if (typeof args[0] === "object" && args[0] !== null) {
    const o = args[0];
    email = o.email;
    password = o.password;
    // accept both first_name / last_name and camelCase
    firstName = o.first_name ?? o.firstName ?? "";
    lastName  = o.last_name  ?? o.lastName  ?? "";
    phone     = o.phone      ?? "";
    address   = o.address    ?? "";
  } else {
    [email, password, firstName = "", lastName = "", phone = "", address = ""] = args;
  }

  if (typeof email !== "string" || typeof password !== "string") {
    return { data: null, error: new Error("Invalid signup parameters: email and password must be strings.") };
  }

  // Pass metadata only to Auth — no direct insert into public.profiles here
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        first_name: firstName,
        last_name:  lastName,
        phone,
        address,
      },
      // emailRedirectTo: `${window.location.origin}/signin` // optional
    },
  });

  return { data, error };
};

  const signOut = async () => { await supabase.auth.signOut(); };

  // Update profile helper used by ProfilePage save button
  const updateProfile = async (patch) => {
    if (!user?.id) throw new Error("Not authenticated");
    const payload = {
      id: user.id, // RLS requires id === auth.uid()
      first_name: patch.first_name ?? profile?.first_name ?? "",
      last_name:  patch.last_name  ?? profile?.last_name  ?? "",
      phone:      patch.phone      ?? profile?.phone      ?? "",
      address:    patch.address    ?? profile?.address    ?? "",
      city:       patch.city       ?? profile?.city       ?? "",
      zip:        patch.zip        ?? profile?.zip        ?? "",
      updated_at: new Date().toISOString(),
    };

    const { data, error } = await supabase
      .from("profiles")
      .upsert(payload)
      .select()
      .single();

    if (error) throw error;
    setProfile(data);
    return data;
  };

  return (
    <AuthContext.Provider value={{ user, profile, signUp, signIn, signOut, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
