import {useEffect, useState} from 'react';
import {useNavigate} from 'react-router-dom';
import {FiHeart, FiTrash2} from 'react-icons/fi';
import {FaStar} from 'react-icons/fa';
import './wishlist.css';
import {resolveProductImage} from './imageUtils';
const readWishlist = () =>
  JSON.parse (localStorage.getItem ('eZyshop_wishlist') || '[]');
const Wishlist = () => {
  const [items, setItems] = useState (readWishlist);
  const navigate = useNavigate ();
  useEffect (() => {
    const sync = () => setItems (readWishlist ());
    window.addEventListener ('eZyshop:wishlist', sync);
    return () => window.removeEventListener ('eZyshop:wishlist', sync);
  }, []);
  const remove = id => {
    const next = items.filter (
      item => Number (item.product_id) !== Number (id)
    );
    localStorage.setItem ('eZyshop_wishlist', JSON.stringify (next));
    setItems (next);
    window.dispatchEvent (new Event ('eZyshop:wishlist'));
  };
  const addToBag = async item => {
    const token = localStorage.getItem ('token');
    if (!token) {
      navigate ('/login');
      return;
    }
    const response = await fetch ('http://localhost:5000/api/cart', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify ({
        product_id: Number (item.product_id),
        quantity: 1,
      }),
    });
    const data = await response.json ();
    if (response.ok) window.dispatchEvent (new Event ('eZyshop:cart'));
    if (!response.ok) alert (data.message || 'Unable to add product');
  };
  return (
    <main className="wishlistPage">
      <div className="wishlistHead">
        <div><p>eZyshop</p><h1>My Wishlist</h1></div>
        <span>{items.length} {items.length === 1 ? 'Item' : 'Items'}</span>
      </div>
      {items.length
        ? <div className="wishlistGrid">
            {items.map (item => {
              var _a;
              const price = Number (item.price || 0);
              const discount = Number (
                (_a = item.discount) !== null && _a !== void 0 ? _a : 10
              );
              const mrp = Math.round (
                price / Math.max (0.01, 1 - discount / 100)
              );
              return (
                <article className="wishlistCard" key={item.product_id}>
                  <div
                    className="wishlistImageWrap"
                    onClick={() => navigate (`/product/${item.product_id}`)}
                  >
                    <img
                      src={resolveProductImage (item.image)}
                      alt={item.name}
                      onError={e => {
                        e.currentTarget.src = '/images/online.jpg';
                      }}
                    /><button
                      type="button"
                      onClick={event => {
                        event.stopPropagation ();
                        remove (item.product_id);
                      }}
                    >
                      <FiTrash2 />
                    </button>
                  </div>
                  <div className="wishlistInfo">
                    <div className="wishBrand">{item.brand || 'eZyshop'}</div>
                    <h2>{item.name}</h2>
                    <div className="wishRating">
                      <span>4.4</span><FaStar /> <small>128 ratings</small>
                    </div>
                    <p className="wishPrice">
                      ₹
                      {price.toLocaleString ('en-IN')}
                      {' '}
                      <del>₹{mrp.toLocaleString ('en-IN')}</del>
                      {' '}
                      <em>{discount}% OFF</em>
                    </p>
                    <div className="wishActions">
                      <button onClick={() => addToBag (item)}>
                        Add to Bag
                      </button>
                      <button
                        onClick={() => navigate (`/product/${item.product_id}`)}
                      >
                        View Details
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        : <div className="wishlistEmpty">
            <FiHeart />
            <h2>Your wishlist is empty</h2>
            <p>Tap the heart on any product to save it here.</p>
            <button onClick={() => navigate ('/products')}>
              Continue Shopping
            </button>
          </div>}
    </main>
  );
};
export default Wishlist;
