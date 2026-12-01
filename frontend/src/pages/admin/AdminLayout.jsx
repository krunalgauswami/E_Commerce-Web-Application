import React from 'react';
import {NavLink, useNavigate} from 'react-router-dom';
import {
  FiGrid,
  FiPackage,
  FiLayers,
  FiShoppingBag,
  FiUsers,
  FiLogOut,
  FiArrowLeft,
  FiUser,
  FiChevronDown,
  FiImage,
  FiCamera,
  FiMail,
} from 'react-icons/fi';
import './admin-layout.css';
export default function AdminLayout({title, subtitle, children}) {
  const nav = useNavigate ();
  const [openProfile, setOpenProfile] = React.useState (false);
  const admin = JSON.parse (localStorage.getItem ('adminUser') || 'null');
  const logout = () => {
    localStorage.removeItem ('adminToken');
    localStorage.removeItem ('adminUser');
    nav ('/admin');
  };
  return (
    <main className="adminLayout">
      <aside className="adminSide">
        <div className="adminSideLogo">
          Easy<span>Shop</span><small>ADMIN PORTAL</small>
        </div>
        <NavLink to="/admin/dashboard"><FiGrid /> Dashboard</NavLink>
        <NavLink to="/admin/products"><FiPackage /> Products & Stock</NavLink>
        <NavLink to="/admin/categories">
          <FiLayers /> Categories & Subcategories
        </NavLink>
        <NavLink to="/admin/orders"><FiShoppingBag /> Customer Orders</NavLink>
        <NavLink to="/admin/users"><FiUsers /> Users & Customers</NavLink>
        <NavLink to="/admin/banners"><FiImage /> Store Banners</NavLink>
        <NavLink to="/admin/thumbnails">
          <FiCamera /> Product Thumbnails
        </NavLink>
        <NavLink to="/admin/messages"><FiMail /> Contact Messages</NavLink>
        <div className="adminSideBottom">
          <button onClick={() => nav ('/')}>
            <FiArrowLeft /> Back to Store
          </button>
          <button onClick={logout}><FiLogOut /> Logout Admin</button>
        </div>
      </aside>
      <section className="adminContent">
        <div className="adminPageHead">
          <div>
            <p>
              <button
                className="adminDashLink"
                onClick={() => nav ('/admin/dashboard')}
              >
                ← Dashboard
              </button>
            </p>
            <h1>{title}</h1>
            <span>{subtitle}</span>
          </div>
          <div className="adminProfileWrap">
            <button
              className="adminProfileBtn"
              onClick={() => setOpenProfile (v => !v)}
            >
              <span className="adminAvatar"><FiUser /></span>
              <span>
                <strong>
                  {(admin === null || admin === void 0 ? void 0 : admin.name) ||
                    'Admin'}
                </strong>
                <small>
                  {(admin === null || admin === void 0
                    ? void 0
                    : admin.email) || ''}
                </small>
              </span>
              <FiChevronDown />
            </button>
            {openProfile &&
              <div className="adminProfileMenu">
                <button
                  onClick={() => {
                    setOpenProfile (false);
                    nav ('/admin/dashboard');
                  }}
                >
                  <FiGrid /> Admin Dashboard
                </button><button
                  onClick={() => {
                    setOpenProfile (false);
                    nav ('/admin/products');
                  }}
                >
                  <FiPackage /> Products & Stock
                </button><button
                  onClick={() => {
                    setOpenProfile (false);
                    nav ('/admin/banners');
                  }}
                >
                  <FiImage /> Store Banners
                </button><button
                  onClick={() => {
                    setOpenProfile (false);
                    nav ('/admin/thumbnails');
                  }}
                >
                  <FiCamera /> Product Thumbnails
                </button><button
                  onClick={() => {
                    setOpenProfile (false);
                    nav ('/admin/messages');
                  }}
                >
                  <FiMail /> Contact Messages
                </button><button onClick={logout}><FiLogOut /> Logout</button>
              </div>}
          </div>
        </div>{children}
      </section>
    </main>
  );
}
