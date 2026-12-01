import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./login.css";
const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const Login = () => {
    const [form, setForm] = useState({ email: "", password: "" });
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const submit = async (event) => {
        event.preventDefault();
        setMessage("");
        if (!form.email.trim() || !form.password) {
            setMessage("Please enter your email and password.");
            return;
        }
        try {
            setLoading(true);
            const response = await fetch(`${API}/auth/login`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email: form.email.trim().toLowerCase(), password: form.password })
            });
            const data = await response.json().catch(() => ({}));
            if (!response.ok)
                throw new Error(data.message || "Login failed. Check backend and MySQL.");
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
    return (<div className="auth-page">
      <form className="auth-card" onSubmit={submit}>
        <div className="auth-brand">eZy<span>Shop</span></div>
        <h1>Welcome Back</h1>
        <p className="auth-subtitle">Login to continue shopping with eZyshop</p>
        <label>Email Address</label>
        <input type="email" placeholder="Enter your email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })}/>
        <label>Password</label>
        <input type="password" placeholder="Enter your password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })}/>
        <button className="auth-button" type="submit" disabled={loading}>{loading ? "Logging in..." : "Login"}</button>
        {message && <p className="auth-error">{message}</p>}
        <p className="auth-switch">Don't have an account? <Link to="/signup">Create Account</Link></p>
      </form>
    </div>);
};
export default Login;
