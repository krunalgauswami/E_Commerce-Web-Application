import {useEffect, useState} from 'react';
import {useNavigate} from 'react-router-dom';
import {FiHeart} from 'react-icons/fi';
import {FaStar} from 'react-icons/fa';
import './product-card.css';
import {getProductFallbackImage, resolveProductImage} from './imageUtils';
const getWishlist = () =>
  JSON.parse (localStorage.getItem ('eZyshop_wishlist') || '[]');
const ProductCard = ({product}) => {
  var _a, _b;
  const navigate = useNavigate ();
  const [wishlisted, setWishlisted] = useState (() =>
    getWishlist ().some (
      item => Number (item.product_id) === Number (product.product_id)
    )
  );
  useEffect (
    () => {
      const sync = () =>
        setWishlisted (
          getWishlist ().some (
            item => Number (item.product_id) === Number (product.product_id)
          )
        );
      window.addEventListener ('eZyshop:wishlist', sync);
      return () => window.removeEventListener ('eZyshop:wishlist', sync);
    },
    [product.product_id]
  );
  const toggleWishlist = event => {
    event.preventDefault ();
    event.stopPropagation ();
    const current = getWishlist ();
    const exists = current.some (
      item => Number (item.product_id) === Number (product.product_id)
    );
    const next = exists
      ? current.filter (
          item => Number (item.product_id) !== Number (product.product_id)
        )
      : [...current, product];
    localStorage.setItem ('eZyshop_wishlist', JSON.stringify (next));
    setWishlisted (!exists);
    window.dispatchEvent (new Event ('eZyshop:wishlist'));
  };
  const openDetails = () => {
    sessionStorage.setItem (
      'eZyshop_selected_product',
      JSON.stringify (product)
    );
    navigate (`/product/${product.product_id}`, {state: {product}});
  };
  const addToCart = async event => {
    event.preventDefault ();
    event.stopPropagation ();
    const token = localStorage.getItem ('token');
    if (!token) {
      navigate ('/login');
      return;
    }
    try {
      const response = await fetch ('http://localhost:5000/api/cart', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify ({product_id: product.product_id, quantity: 1}),
      });
      const data = await response.json ();
      if (!response.ok)
        throw new Error (data.message || 'Unable to add product');
      window.dispatchEvent (new Event ('eZyshop:cart'));
    } catch (error) {
      console.error ('Add to bag failed:', error);
    }
  };
  const price = Number (product.price || 0);
  const discount = Math.max (
    0,
    Number ((_a = product.discount) !== null && _a !== void 0 ? _a : 10)
  );
  const mrp = Math.round (price / Math.max (0.01, 1 - discount / 100));
  const rating = (4.2 + (Number (product.product_id) || 1) % 5 / 10).toFixed (
    1
  );
  const stock = Number (
    (_b = product.stock) !== null && _b !== void 0 ? _b : 20
  );
  const outOfStock = stock <= 0;
  return (
    <article
      className={`box ${outOfStock ? 'outOfStockCard' : ''}`}
      onClick={openDetails}
    >
      <div className="productImageWrap">
        <img
          className="img"
          src={resolveProductImage (product.image, product.product_id)}
          alt={product.name}
          onError={e => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = getProductFallbackImage (product.product_id);
          }}
        />
        <button
          className={`wishlistBtn ${wishlisted ? 'active' : ''}`}
          onClick={toggleWishlist}
          aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          type="button"
        >
          <FiHeart fill={wishlisted ? 'currentColor' : 'none'} />
        </button>
        <div className="discountBadge">{discount}% OFF</div>
        <div className="ratingBadge"><span>{rating}</span><FaStar /></div>
      </div>

      <div className="stockLabel">
        {outOfStock
          ? 'OUT OF STOCK'
          : stock <= 5 ? `Only ${stock} pieces left` : 'In stock'}
      </div>
      <div className="productText">
        <div className="pc-brand">{product.brand || ''}</div>
        <div className="pc-name">{product.name}</div>
        <div className="pc-priceRow">
          <span className="pc-price">₹{price.toLocaleString ('en-IN')}</span>
          <span className="pc-mrp">₹{mrp.toLocaleString ('en-IN')}</span>
          <span className="pc-off">{discount}% OFF</span>
        </div>
      </div>

      <button
        className="add-cart-btn"
        onClick={addToCart}
        type="button"
        disabled={outOfStock}
      >
        {outOfStock ? 'Out of Stock' : 'Add to Bag'}
      </button>
    </article>
  );
};
export default ProductCard;
