import {useEffect, useMemo, useState} from 'react';
import {useNavigate} from 'react-router-dom';
import {getProductFallbackImage, resolveProductImage} from './imageUtils';
import './orders.css';
const steps = ['Placed', 'Packed', 'Shipped', 'Delivered'];
export default function Orders () {
  const [rows, setRows] = useState ([]),
    [loading, setLoading] = useState (true),
    [error, setError] = useState ('');
  const nav = useNavigate ();
  useEffect (
    () => {
      const token = localStorage.getItem ('token');
      if (!token) {
        nav ('/login');
        return;
      }
      fetch ('http://localhost:5000/api/orders', {
        headers: {Authorization: `Bearer ${token}`},
      })
        .then (async r => {
          const d = await r.json ();
          if (!r.ok) throw Error (d.message || 'Orders could not be loaded');
          setRows (Array.isArray (d) ? d : []);
        })
        .catch (e => setError (e.message))
        .finally (() => setLoading (false));
    },
    [nav]
  );
  const orders = useMemo (
    () => {
      const map = new Map ();
      rows.forEach (r => {
        if (!map.has (r.order_id)) map.set (r.order_id, {...r, items: []});
        map.get (r.order_id).items.push (r);
      });
      return [...map.values ()];
    },
    [rows]
  );
  if (loading)
    return (
      <main className="ordersPage">
        <h1>My Orders</h1><p>Loading orders...</p>
      </main>
    );
  if (error)
    return (
      <main className="ordersPage">
        <h1>My Orders</h1><p className="ordersError">{error}</p>
      </main>
    );
  return (
    <main className="ordersPage">
      <div className="ordersHead">
        <div><span>MY ACCOUNT</span><h1>My Orders</h1></div>
        <button onClick={() => nav ('/products')}>Continue Shopping</button>
      </div>
      {orders.length === 0
        ? <div className="emptyOrders">
            <h2>No orders yet</h2><p>Your placed orders will appear here.</p>
          </div>
        : orders.map (o => {
            const current = steps.indexOf (o.status);
            return (
              <section className="orderCard" key={o.order_id}>
                <div className="orderTop">
                  <div>
                    <b>Order #{o.order_id}</b>
                    <small>
                      {new Date (o.created_at).toLocaleDateString ('en-IN')}
                    </small>
                  </div>
                  <strong>
                    ₹{Number (o.total_amount).toLocaleString ('en-IN')}
                  </strong>
                </div>
                <div className="orderStatus">
                  <b>Order Status: <span>{o.status}</span></b>
                  <div className="statusTrack">
                    {steps.map ((step, i) => (
                      <div
                        className={`statusStep ${i <= current && o.status !== 'Cancelled' ? 'done' : ''}`}
                        key={step}
                      >
                        <i>
                          {i <= current && o.status !== 'Cancelled'
                            ? '✓'
                            : i + 1}
                        </i>
                        <span>{step}</span>
                      </div>
                    ))}
                  </div>
                  {o.status === 'Cancelled' &&
                    <div className="cancelled">This order was cancelled.</div>}
                </div>
                <div className="orderItems">
                  {o.items.map ((it, idx) => {
                    const itemTotal =
                      Number (it.price || 0) * Number (it.quantity || 0);
                    return (
                      <div className="orderItem" key={idx}>
                        <img
                          src={resolveProductImage (it.image, it.product_id)}
                          alt={it.name}
                          onError={e => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = getProductFallbackImage (
                              it.product_id
                            );
                          }}
                        />
                        <div className="orderItemInfo">
                          <b>{it.name}</b>
                          <p>
                            Qty:
                            {' '}
                            {it.quantity}
                            {' '}
                            × ₹
                            {Number (it.price).toLocaleString ('en-IN')}
                          </p>
                        </div>
                        <strong className="orderItemTotal">
                          ₹{itemTotal.toLocaleString ('en-IN')}
                        </strong>
                      </div>
                    );
                  })}
                </div>
                <div className="orderMeta">
                  <span>Payment: <b>{o.payment_method}</b></span>
                  <span>Delivery: <b>{o.address}</b></span>
                </div>
              </section>
            );
          })}
    </main>
  );
}
