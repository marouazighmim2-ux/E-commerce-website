import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Home from './pages/Home';
import Layout from './components/layout/Layout';

import Services from './pages/Services';
import Shop from './pages/Shop';
import Contact from './pages/Contact';
import Cart from './pages/Cart';
import ProductDetails from './pages/ProductDetails';
import Checkout from './pages/Checkout';
import RepairRequest from './pages/RepairRequest';
import RepairTracking from './pages/RepairTracking';
import { CartProvider } from './context/CartContext';
import { AuthProvider } from './context/AuthContext';
import { WishlistProvider } from './context/WishlistContext';
import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';
import MyOrders from './pages/MyOrders';
import OrderDetails from './pages/OrderDetails';
import MyRepairs from './pages/MyRepairs';
import Wishlist from './pages/Wishlist';
import Admin from './pages/Admin';
import { useAuth } from './context/useAuth';

const NotFound = () => <div className="min-h-screen bg-white px-4 py-24 text-center dark:bg-navy-950"><h1 className="text-6xl font-black text-primary-600">404</h1><h2 className="mt-4 text-2xl font-bold text-navy-900 dark:text-white">Page Not Found</h2><p className="mt-2 text-slate-500 dark:text-slate-400">The page you&apos;re looking for doesn&apos;t exist.</p><a href="/noryfix/" className="mt-6 inline-block rounded-lg bg-primary-600 px-5 py-3 font-semibold text-white">Back to Home</a></div>;

const ProtectedAdminRoute = () => {
  const { user } = useAuth();
  return user?.role === 'ADMIN' ? <Admin /> : <Navigate to="/login" replace />;
};

function App() {
  return (
    <AuthProvider>
      <WishlistProvider>
        <CartProvider>
          <Router basename="/noryfix">
            <Layout>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/services" element={<Services />} />
                <Route path="/shop" element={<Shop />} />
                <Route path="/shop/product/:id" element={<ProductDetails />} />
                <Route path="/cart" element={<Cart />} />
                <Route path="/checkout" element={<Checkout />} />
                <Route path="/repair/request" element={<RepairRequest />} />
                <Route path="/repair/track" element={<RepairTracking />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/profile" element={<Profile />} />
                <Route path="/orders" element={<MyOrders />} />
                <Route path="/orders/:orderNumber" element={<OrderDetails />} />
                <Route path="/repairs" element={<MyRepairs />} />
                <Route path="/wishlist" element={<Wishlist />} />
                <Route path="/admin" element={<ProtectedAdminRoute />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Layout>
          </Router>
        </CartProvider>
      </WishlistProvider>
    </AuthProvider>
  );
}

export default App;
