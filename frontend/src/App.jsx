import "./App.css";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Main from "./pages/user/Main";
import Header from "./pages/user/Header";
import Footer from "./pages/user/Footer";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Orders from "./pages/user/Orders";
import Wishlist from "./pages/user/Wishlist";
import Cart from "./pages/user/Cart";
import Checkout from "./pages/user/Checkout";
import Profile from "./pages/user/Profile";
import AboutUs from "./pages/user/AboutUs";
import ContactUs from "./pages/user/ContactUs";
import InfoPage from "./pages/user/InfoPage";
import OrderSuccess from "./pages/user/OrderSuccess";
import AdminLogin from "./pages/admin/AdminLogin";
import Messages from "./pages/admin/Messages";
import Thumbnails from "./pages/admin/Thumbnails";
import AdminDashboard from "./pages/admin/AdminDashboard";
import Products from "./pages/admin/Products";
import Categories from "./pages/admin/Categories";
import AdminOrders from "./pages/admin/Orders";
import User from "./pages/admin/User";
import Banners from "./pages/admin/Banners";
const AdminRoute = ({ children }) => localStorage.getItem('adminToken') ? children : <Navigate to="/admin" replace/>;
const UserPage = ({ children }) => <><Header />{children}<Footer /></>;
export default function App() {
    return <BrowserRouter><Routes>
    <Route path="/login" element={<Login />}/><Route path="/signup" element={<Signup />}/>
    <Route path="/orders" element={<UserPage><Orders /></UserPage>}/><Route path="/wishlist" element={<UserPage><Wishlist /></UserPage>}/><Route path="/cart" element={<UserPage><Cart /></UserPage>}/><Route path="/checkout" element={<UserPage><Checkout /></UserPage>}/><Route path="/profile" element={<UserPage><Profile /></UserPage>}/><Route path="/about" element={<UserPage><AboutUs /></UserPage>}/><Route path="/contact" element={<UserPage><ContactUs /></UserPage>}/>
    <Route path="/faq" element={<UserPage><InfoPage type="faq"/></UserPage>}/><Route path="/terms" element={<UserPage><InfoPage type="terms"/></UserPage>}/><Route path="/privacy" element={<UserPage><InfoPage type="privacy"/></UserPage>}/><Route path="/returns" element={<UserPage><InfoPage type="returns"/></UserPage>}/><Route path="/order-success/:id" element={<UserPage><OrderSuccess /></UserPage>}/>
    <Route path="/admin" element={<AdminLogin />}/><Route path="/admin/dashboard" element={<AdminRoute><AdminDashboard /></AdminRoute>}/><Route path="/admin/products" element={<AdminRoute><Products /></AdminRoute>}/><Route path="/admin/categories" element={<AdminRoute><Categories /></AdminRoute>}/><Route path="/admin/orders" element={<AdminRoute><AdminOrders /></AdminRoute>}/><Route path="/admin/users" element={<AdminRoute><User /></AdminRoute>}/><Route path="/admin/banners" element={<AdminRoute><Banners /></AdminRoute>}/><Route path="/admin/thumbnails" element={<AdminRoute><Thumbnails /></AdminRoute>}/><Route path="/admin/messages" element={<AdminRoute><Messages /></AdminRoute>}/>
    <Route path="/" element={<Main />}/><Route path="/products" element={<Main />}/><Route path="/product/:id" element={<Main />}/><Route path="*" element={<Main />}/>
    </Routes></BrowserRouter>;
}
