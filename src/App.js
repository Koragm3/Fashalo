
import './App.css';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import HomePage from './pages/HomePage';
import ProductsPage from './pages/ProductsPage';
import CartPage from './pages/CartPage';
import Navbar from './components/Navbar';
import ProductDetailPage from './pages/ProductDetailPage';
import CheckoutPage from './pages/CheckoutPage';
import SignUpPage from './pages/SignUpPage';
import SignInPage from './pages/SignInPage';
import ProfilePage from "./pages/ProfilePage";
import { PayPalScriptProvider } from "@paypal/react-paypal-js";
import OrdersPage from './pages/OrdersPage';


function App() {
  return (
    <div className="app-container">
      <PayPalScriptProvider options={{
        "client-id": process.env.REACT_APP_PAYPAL_CLIENT_ID, // sandbox or live
        currency: "SEK",
        intent: "CAPTURE",
        locale: "sv_SE"
      }}>
      <Router>
        <Navbar />
        <main className="section">
        <div className="container">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/products" element={<ProductsPage />} />
          <Route path="/products/:id" element={<ProductDetailPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/signup" element={<SignUpPage />} />
          <Route path="/signin" element={<SignInPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/orders" element={<OrdersPage />} />

        </Routes>
        </div>
        </main>
      </Router>
      </PayPalScriptProvider>
    </div>
  );
}
export default App;
