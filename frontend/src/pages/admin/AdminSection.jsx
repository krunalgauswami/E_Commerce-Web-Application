import {Link, useNavigate} from 'react-router-dom';
import './admin-section.css';
const AdminSection = ({title}) => {
  const nav = useNavigate ();
  if (!localStorage.getItem ('adminToken'))
    return (
      <div className="adminSection">
        <h1>Admin Login Required</h1>
        <button onClick={() => nav ('/admin')}>Go to Admin Login</button>
      </div>
    );
  return (
    <main className="adminSection">
      <Link to="/admin/dashboard">← Dashboard</Link>
      <h1>{title}</h1>
      <div className="adminSectionCard">
        <h2>{title}</h2>
        <p>
          eZyshop admin management section. This is connected to the admin portal and can be expanded with MySQL data management.
        </p>
        <div className="adminSectionGrid">
          <span>Add</span>
          <span>Edit</span>
          <span>Delete</span>
          <span>Search</span>
        </div>
      </div>
    </main>
  );
};
export default AdminSection;
