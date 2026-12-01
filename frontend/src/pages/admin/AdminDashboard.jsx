import {Link} from 'react-router-dom';
import AdminLayout from './AdminLayout';
import './admin-dashboard.css';
export default function AdminDashboard () {
  return (
    <AdminLayout
      title="Store Overview & Analytics"
      subtitle="Manage your online fashion store from one place."
    >
      <div className="stats">
        <div><span>Total Revenue</span><strong>₹4,895</strong></div>
        <div><span>Total Orders</span><strong>2</strong></div>
        <div><span>Live Products</span><strong>24</strong></div>
        <div><span>Customer Accounts</span><strong>2</strong></div>
      </div>
      <div className="adminActions">
        <Link to="/admin/products">Add / Manage Products</Link>
        <Link to="/admin/categories">Manage Categories</Link>
        <Link to="/admin/orders">Fulfill Orders</Link>
        <Link to="/admin/users">Registered Users</Link>
      </div>
    </AdminLayout>
  );
}
