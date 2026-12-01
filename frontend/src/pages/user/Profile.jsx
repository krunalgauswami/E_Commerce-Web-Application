import {useEffect, useState} from 'react';
import {useNavigate} from 'react-router-dom';
import './profile.css';
const Profile = () => {
  var _a;
  const [user, setUser] = useState (null);
  const [error, setError] = useState ('');
  const [address, setAddress] = useState (
    localStorage.getItem ('eZyshop_address') || ''
  );
  const [saved, setSaved] = useState (false);
  const nav = useNavigate ();
  useEffect (
    () => {
      const token = localStorage.getItem ('token');
      if (!token) {
        nav ('/login', {replace: true});
        return;
      }
      fetch ('http://localhost:5000/api/auth/profile', {
        headers: {Authorization: `Bearer ${token}`},
      })
        .then (async r => {
          const d = await r.json ();
          if (!r.ok) throw Error (d.message);
          setUser (d);
          localStorage.setItem ('user', JSON.stringify (d));
        })
        .catch (e => {
          setError (e.message);
          localStorage.removeItem ('token');
          localStorage.removeItem ('user');
        });
    },
    [nav]
  );
  const logout = () => {
    localStorage.clear ();
    nav ('/login');
  };
  return (
    <main className="profilePage">
      {error && <p className="profileError">{error}</p>}{user &&
        <div className="profileLayout">
          <aside>
            <div className="avatar">
              {(_a = user.name) === null || _a === void 0
                ? void 0
                : _a.charAt (0).toUpperCase ()}
            </div>
            <h2>{user.name}</h2>
            <p>{user.email}</p>
            <button className="active">My Profile</button>
            <button onClick={() => nav ('/orders')}>My Orders</button>
            <button onClick={() => nav ('/wishlist')}>My Wishlist</button>
            <button onClick={() => nav ('/cart')}>My Bag</button>
            <button onClick={logout}>Logout</button>
          </aside>
          <section className="profileCard">
            <h1>Account Details</h1>
            <div className="profileRow">
              <span>Name</span><b>{user.name}</b>
            </div>
            <div className="profileRow">
              <span>Email</span><b>{user.email}</b>
            </div>
            <div className="profileRow">
              <span>Member Since</span>
              <b>{new Date (user.created_at).toLocaleDateString ('en-IN')}</b>
            </div>
            <div className="savedAddressBox">
              <h2>Saved Delivery Address</h2>
              <textarea
                value={address}
                onChange={e => setAddress (e.target.value)}
                placeholder="House no., street, area, city, state, pincode"
              />
              <button
                onClick={() => {
                  localStorage.setItem ('eZyshop_address', address.trim ());
                  setSaved (true);
                  setTimeout (() => setSaved (false), 1800);
                }}
              >
                Save Address
              </button>{saved && <small>Address saved successfully.</small>}
            </div>
          </section>
        </div>}
    </main>
  );
};
export default Profile;
