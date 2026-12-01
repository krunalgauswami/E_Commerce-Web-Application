import {useEffect, useMemo, useState} from 'react';
import AdminLayout from './AdminLayout';
export default function User () {
  const [rows, setRows] = useState ([]),
    [search, setSearch] = useState (''),
    [loading, setLoading] = useState (true),
    [error, setError] = useState ('');
  const token = localStorage.getItem ('adminToken');
  const load = async () => {
    try {
      setLoading (true);
      const r = await fetch ('http://localhost:5000/api/admin/users', {
        headers: {Authorization: `Bearer ${token}`},
      }),
        d = await r.json ();
      if (!r.ok) throw Error (d.message);
      setRows (d);
    } catch (e) {
      setError (e.message);
    } finally {
      setLoading (false);
    }
  };
  useEffect (() => {
    load ();
  }, []);
  const f = useMemo (
    () =>
      rows.filter (r =>
        `${r.name} ${r.email} ${r.user_id}`
          .toLowerCase ()
          .includes (search.toLowerCase ())
      ),
    [rows, search]
  );
  return (
    <AdminLayout
      title="Users & Customers"
      subtitle="Registered users and their order activity."
    >
      <section className="adminDataPanel">
        <div className="adminToolbar">
          <h2>Registered Customers</h2>
          <div className="adminSearch">
            <input
              value={search}
              onChange={e => setSearch (e.target.value)}
              placeholder="Search user or email..."
            />
          </div>
          <button className="adminButton" onClick={load}>Refresh</button>
        </div>
        {loading
          ? <div className="adminEmpty">Loading...</div>
          : error
              ? <div className="adminError">{error}</div>
              : <div className="adminTableWrap">
                  <table className="adminTable">
                    <thead>
                      <tr>
                        <th>User ID</th>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Joined</th>
                        <th>Orders</th>
                        <th>Total Spent</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {f.map (r => (
                        <tr key={r.user_id}>
                          <td>#{r.user_id}</td>
                          <td><strong>{r.name}</strong></td>
                          <td>{r.email}</td>
                          <td>
                            {new Date (r.created_at).toLocaleDateString (
                              'en-IN'
                            )}
                          </td>
                          <td>{r.order_count}</td>
                          <td>
                            ₹
                            {Number (r.total_spent || 0).toLocaleString (
                              'en-IN'
                            )}
                          </td>
                          <td><span className="pill green">Active</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>}
      </section>
    </AdminLayout>
  );
}
