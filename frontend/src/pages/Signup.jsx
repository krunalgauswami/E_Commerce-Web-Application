import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./login.css";
const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const Signup = () => {
    const [form, setForm] = useState({ name: "", email: "", password: "", confirmPassword: "" });
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const submit = async (event) => {
        event.preventDefault();
        setMessage("");
        const name = form.name.trim();
        const email = form.email.trim().toLowerCase();
        if (!name || !email || !form.password || !form.confirmPassword) {
            setMessage("Please fill all fields.");
            return;
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            setMessage("Please enter a valid email address.");
            return;
        }
        if (form.password.length < 6) {
            setMessage("Password must be at least 6 characters.");
            return;
        }
        if (form.password !== form.confirmPassword) {
            setMessage("Passwords do not match.");
            return;
        }
        try {
            setLoading(true);
            const response = await fetch(`${API}/auth/signup`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name, email, password: form.password })
            });
            const data = await response.json().catch(() => ({}));
            if (!response.ok)
                throw new Error(data.message || "Signup failed. Check backend and MySQL.");
            localStorage.setItem("token", data.token);
            localStorage.setItem("user", JSON.stringify(data.user));
            navigate("/", { replace: true });
        }
        catch (error) {
            setMessage(error.message || "Unable to connect to backend. Start backend and MySQL.");
        }
        finally {
            setLoading(false);
        }
    };
    const update = (field) => (event) => setForm({ ...form, [field]: event.target.value });
    return (<div className="auth-page">
      <form className="auth-card" onSubmit={submit}>
        <div className="auth-brand">Easy<span>Shop</span></div>
        <h1>Create Account</h1>
        <p className="auth-subtitle">Join eZyshop and start shopping today</p>
        <label>Full Name</label>
        <input placeholder="Enter your full name" value={form.name} onChange={update("name")}/>
        <label>Email Address</label>
        <input type="email" placeholder="Enter your email" value={form.email} onChange={update("email")}/>
        <label>Password</label>
        <input type="password" placeholder="Minimum 6 characters" value={form.password} onChange={update("password")}/>
        <label>Confirm Password</label>
        <input type="password" placeholder="Re-enter password" value={form.confirmPassword} onChange={update("confirmPassword")}/>
        <button className="auth-button" type="submit" disabled={loading}>{loading ? "Creating account..." : "Sign Up"}</button>
        {message && <p className="auth-error">{message}</p>}
        <p className="auth-switch">Already have an account? <Link to="/login">Login</Link></p>
      </form>
    </div>);
};
export default Signup;
