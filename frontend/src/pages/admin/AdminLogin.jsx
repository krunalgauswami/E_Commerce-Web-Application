import {useState} from 'react';
import {useNavigate} from 'react-router-dom';
import './admin-login.css';
const AdminLogin = () => {
  const [f, setF] = useState ({userId: '', email: '', password: ''});
  const [msg, setMsg] = useState ('');
  const nav = useNavigate ();
  const submit = async e => {
    e.preventDefault ();
    setMsg ('');
    try {
      const r = await fetch ('http://localhost:5000/api/auth/admin-login', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify (f),
      });
      const d = await r.json ();
      if (!r.ok) throw new Error (d.message);
      localStorage.setItem ('adminToken', d.token);
      localStorage.setItem ('adminUser', JSON.stringify (d.user));
      nav ('/admin/dashboard');
    } catch (e) {
      setMsg (e.message);
    }
  };
  return (
    <main className="adminLoginPage">
      <form onSubmit={submit} className="adminLoginCard">
        <div className="adminLogo">eZy<span>Shop</span></div>
        <p>Admin Portal</p>
        <h1>Welcome Admin</h1>
        <input
          placeholder="User ID (optional)"
          value={f.userId}
          onChange={e => setF ({...f, userId: e.target.value})}
        />
        <input
          type="email"
          required
          placeholder="Admin Email"
          value={f.email}
          onChange={e => setF ({...f, email: e.target.value})}
        />
        <input
          type="password"
          required
          placeholder="Password"
          value={f.password}
          onChange={e => setF ({...f, password: e.target.value})}
        />
        {msg && <div className="adminError">{msg}</div>}
        <button>LOGIN TO ADMIN</button>
      </form>
    </main>
  );
};
export default AdminLogin;
