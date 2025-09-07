import { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../supabase';
import { useAuth } from './AuthContext';

const CartContext = createContext();

export function CartProvider({ children }) {
  const { user } = useAuth();
  const [cart, setCart] = useState([]);
  const [loadedFromDB, setLoadedFromDB] = useState(false);

  // Force reloading cart when user changes
  useEffect(() => {
    setLoadedFromDB(false);
  }, [user]);

  // 🧠 Log cart changes
  useEffect(() => {
    console.log('🧠 Cart State Changed:', cart);
  }, [cart]);

  // 🧠 Log user/loadDB changes
  useEffect(() => {
    console.log('📦 Loading cart... user:', user, 'loadedFromDB:', loadedFromDB);
  }, [user, loadedFromDB]);

  // 📥 Load cart from Supabase or localStorage
  useEffect(() => {
    const loadCart = async () => {
      if (user && !loadedFromDB) {
        console.log('🛒 Trying to load cart from Supabase for:', user.id);
        const { data, error } = await supabase
          .from('carts')
          .select('cart')
          .eq('user_id', user.id)
          .maybeSingle();

        if (error) {
          console.error('❌ Error loading cart from Supabase:', error.message);
        }

        if (data?.cart) {
          console.log('✅ Cart loaded from Supabase:', data.cart);
          setCart(data.cart);
        } else {
          console.log('🟡 No cart found in Supabase. Starting fresh.');
        }

        setLoadedFromDB(true);
      }

      if (!user && !loadedFromDB) {
        const storedCart = localStorage.getItem('cart');
        if (storedCart) {
          console.log('📦 Loaded cart from localStorage');
          setCart(JSON.parse(storedCart));
        }
        setLoadedFromDB(true);
      }
    };

    loadCart();
  }, [user, loadedFromDB]);

  // 💾 Save cart to Supabase or localStorage
  useEffect(() => {
    const saveCart = async () => {
      if (!loadedFromDB) return;

      if (user) {
        console.log('💾 Saving cart to Supabase:', cart);
        const { error } = await supabase
          .from('carts')
          .upsert({ user_id: user.id, cart }, { onConflict: ['user_id'] });

        if (error) {
          console.error('❌ Error saving cart to Supabase:', error.message);
        } else {
          console.log('✅ Cart saved to Supabase');
        }
      } else {
        console.log('💾 Saving cart to localStorage');
        localStorage.setItem('cart', JSON.stringify(cart));
      }
    };

    saveCart();
  }, [cart, user, loadedFromDB]);

  // 👋 Clear cart when user logs out
  useEffect(() => {
    if (!user && loadedFromDB && cart.length > 0) {
      console.log('👋 User logged out. Clearing cart...');
      setCart([]);
      localStorage.removeItem('cart');
    }
  }, [user, loadedFromDB]);

  // ➕ Add item to cart
  const addToCart = (product) => {
    setCart((prev) => [...prev, product]);
  };

  // ➖ Remove one instance of item
  const removeFromCart = (productId) => {
    setCart((prev) => {
      const index = prev.findIndex((p) => p.id === productId);
      if (index !== -1) {
        const newCart = [...prev];
        newCart.splice(index, 1);
        return newCart;
      }
      return prev;
    });
  };

  return (
    <CartContext.Provider value={{ cart, addToCart, removeFromCart }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}
