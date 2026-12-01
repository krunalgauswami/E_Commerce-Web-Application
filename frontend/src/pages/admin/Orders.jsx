import {useEffect, useMemo, useState} from 'react';
import AdminLayout from './AdminLayout';
import {getProductFallbackImage, resolveProductImage} from '../user/imageUtils';
const API = 'http://localhost:5000/api';
export default function Orders () {
  const [rows, setRows] = useState ([]),
    [search, setSearch] = useState (''),
    [loading, setLoading] = useState (true),
    [error, setError] = useState ('');
  const token = localStorage.getItem ('adminToken');
  const load = async () => {
    try {
      setLoading (true);
      const r = await fetch (`${API}/admin/orders`, {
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
        `${r.order_id} ${r.customer_name} ${r.customer_email} ${r.product_name}`
          .toLowerCase ()
          .includes (search.toLowerCase ())
      ),
    [rows, search]
  );
  const update = async (id, status) => {
    const r = await fetch (`${API}/admin/orders/${id}/status`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify ({status}),
    });
    if (!r.ok) alert ((await r.json ()).message);
    else load ();
  };
  return (
    <AdminLayout
      title="Customer Orders"
      subtitle="View customers, ordered products, amount, payment and status."
    >
      <section className="adminDataPanel">
        <div className="adminToolbar">
          <h2>All Customer Orders</h2>
          <div className="adminSearch">
            <input
              value={search}
              onChange={e => setSearch (e.target.value)}
              placeholder="Search order or customer..."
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
                        <th>Order</th>
                        <th>Customer</th>
                        <th>Product</th>
                        <th>Qty</th>
                        <th>Amount</th>
                        <th>Address</th>
                        <th>Payment</th>
                        <th>Status</th>
                        <th>Manage</th>
                      </tr>
                    </thead>
                    <tbody>
                      {f.map (r => (
                        <tr key={`${r.order_id}-${r.product_id}`}>
                          <td>
                            #
                            {r.order_id}
                            <br />
                            <small>
                              {new Date (r.created_at).toLocaleDateString (
                                'en-IN'
                              )}
                            </small>
                          </td>
                          <td>
                            <strong>{r.customer_name}</strong>
                            <br />
                            <small>{r.customer_email}</small>
                          </td>
                          <td>
                            <img
                              src={resolveProductImage (r.image)}
                              alt=""
                              style={{
                                width: 40,
                                height: 50,
                                objectFit: 'cover',
                                verticalAlign: 'middle',
                                marginRight: 8,
                                borderRadius: 5,
                              }}
                            />
                            {r.product_name}
                          </td>
                          <td>{r.quantity}</td>
                          <td>
                            ₹{Number (r.total_amount).toLocaleString ('en-IN')}
                          </td>
                          <td style={{minWidth: 220}}>{r.address}</td>
                          <td>{r.payment_method}</td>
                          <td>
                            <span
                              className={`pill ${r.status === 'Delivered' ? 'green' : r.status === 'Cancelled' ? 'red' : 'orange'}`}
                            >
                              {r.status}
                            </span>
                          </td>
                          <td>
                            <select
                              value={r.status}
                              onChange={e =>
                                update (r.order_id, e.target.value)}
                            >
                              <option>Placed</option>
                              <option>Packed</option>
                              <option>Shipped</option>
                              <option>Delivered</option>
                              <option>Cancelled</option>
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>}
      </section>
    </AdminLayout>
  );
}
