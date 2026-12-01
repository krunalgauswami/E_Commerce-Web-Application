import {useEffect, useMemo, useState} from 'react';
import {useNavigate} from 'react-router-dom';
import {FiMinus, FiPlus, FiTrash2, FiHeart} from 'react-icons/fi';
import {productImages} from './productImages';
import './cart.css';
import {resolveProductImage} from './imageUtils';
const API = 'http://localhost:5000/api';
const Cart = () => {
  const [items, setItems] = useState ([]);
  const [loading, setLoading] = useState (true);
  const navigate = useNavigate ();
  const token = localStorage.getItem ('token');
  const load = () => {
    if (!token) {
      setLoading (false);
      return;
    }
    fetch (`${API}/cart`, {headers: {Authorization: `Bearer ${token}`}})
      .then (r => r.json ())
      .then (d => setItems (Array.isArray (d) ? d : []))
      .catch (() => setItems ([]))
      .finally (() => setLoading (false));
  };
  useEffect (load, []);
  const update = async (id, quantity) => {
    if (quantity < 1) return;
    await fetch (`${API}/cart/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify ({quantity}),
    });
    window.dispatchEvent (new Event ('eZyshop:cart'));
    load ();
  };
  const remove = async id => {
    await fetch (`${API}/cart/${id}`, {
      method: 'DELETE',
      headers: {Authorization: `Bearer ${token}`},
    });
    window.dispatchEvent (new Event ('eZyshop:cart'));
    load ();
  };
  const moveToWishlist = item => {
    const current = JSON.parse (
      localStorage.getItem ('eZyshop_wishlist') || '[]'
    );
    if (
      !current.some (x => Number (x.product_id) === Number (item.product_id))
    ) {
      const next = [...current, item];
      localStorage.setItem ('eZyshop_wishlist', JSON.stringify (next));
      window.dispatchEvent (new Event ('eZyshop:wishlist'));
    }
  };
  const subtotal = useMemo (
    () =>
      items.reduce ((s, i) => s + Number (i.price) * Number (i.quantity), 0),
    [items]
  );
  const mrp = Math.round (subtotal * 2.2),
    discount = Math.max (0, mrp - subtotal);
  const shipping = subtotal >= 1000 ? 0 : subtotal > 0 ? 60 : 0;
  const total = subtotal + shipping;
  if (!token)
    return (
      <main className="cartPage cartEmpty">
        <h1>My Bag</h1>
        <p>Please login to view your bag.</p>
        <button onClick={() => navigate ('/login')}>LOGIN</button>
      </main>
    );
  if (loading)
    return <main className="cartPage"><h1>My Bag</h1><p>Loading...</p></main>;
  return (
    <main className="cartPage">
      <div className="cartHead">
        <div><span>eZyshop</span><h1>My Bag</h1></div>
        <b>{items.length} {items.length === 1 ? 'Item' : 'Items'}</b>
      </div>
      {!items.length
        ? <div className="cartEmpty">
            <h2>Your bag is empty</h2>
            <p>Add products from the store and continue shopping.</p>
            <button onClick={() => navigate ('/products')}>SHOP NOW</button>
          </div>
        : <div className="cartLayout">
            <section className="cartItems">
              {items.map (i => (
                <article className="cartItem" key={i.cart_id}>
                  <img
                    src={
                      productImages[Number (i.product_id)] ||
                        resolveProductImage (i.image)
                    }
                    alt={i.name}
                    onError={e => {
                      e.currentTarget.src = '/images/online.jpg';
                    }}
                  />
                  <div className="cartInfo">
                    <h2>{i.name}</h2>
                    <p>
                      {i.brand || 'Premium fashion'} • {i.category || 'Fashion'}
                    </p>
                    <strong>
                      ₹{Number (i.price).toLocaleString ('en-IN')}
                    </strong>
                    <div className="qtyBox">
                      <button
                        onClick={() =>
                          update (i.cart_id, Number (i.quantity) - 1)}
                      >
                        <FiMinus />
                      </button>
                      <b>{i.quantity}</b>
                      <button
                        onClick={() =>
                          update (i.cart_id, Number (i.quantity) + 1)}
                      >
                        <FiPlus />
                      </button>
                    </div>
                    <div className="cartActions">
                      <button onClick={() => remove (i.cart_id)}>
                        <FiTrash2 /> Remove
                      </button>
                      <button onClick={() => moveToWishlist (i)}>
                        <FiHeart /> Move to Wishlist
                      </button>
                    </div>
                  </div>
                  <b className="lineTotal">
                    ₹
                    {(Number (i.price) * Number (i.quantity)).toLocaleString (
                      'en-IN'
                    )}
                  </b>
                </article>
              ))}
            </section>
            <aside className="priceBox">
              <h2>PRICE DETAILS</h2>
              <div>
                <span>Total MRP</span><b>₹{mrp.toLocaleString ('en-IN')}</b>
              </div>
              <div>
                <span>Discount on MRP</span>
                <b className="pink">- ₹{discount.toLocaleString ('en-IN')}</b>
              </div>
              <div>
                <span>Delivery Fee</span>
                <b className={shipping === 0 ? 'pink' : ''}>
                  {shipping === 0 ? 'FREE' : '₹60'}
                </b>
              </div>
              {shipping > 0 &&
                <p className="shippingHint">
                  Shop for ₹
                  {(1000 - subtotal).toLocaleString ('en-IN')}
                  {' '}
                  more to get FREE delivery
                </p>}
              <hr />
              <div className="total">
                <span>Total Amount</span>
                <b>₹{total.toLocaleString ('en-IN')}</b>
              </div>
              <button className="buyNow" onClick={() => navigate ('/checkout')}>
                BUY NOW
              </button>
            </aside>
          </div>}
    </main>
  );
};
export default Cart;
