import {useEffect, useState} from 'react';
import {useLocation, useNavigate, useParams} from 'react-router-dom';
import {FaStar} from 'react-icons/fa';
import './product-details.css';
import {getProductFallbackImage, resolveProductImage} from './imageUtils';
const brandMap = {
  1: 'SZN',
  2: 'Moda Rapido',
  3: 'KEESOR',
  4: 'MABISH',
  5: 'RARE RABBIT',
  6: 'ER LIFE style',
  7: 'bacca bucci',
  8: 'The Indian Garage Co',
  9: 'BAESD',
  10: 'NEXT',
  11: 'HERE&NOW',
  12: 'CHINRAAG',
  13: 'KEESOR',
  14: 'SF JEANS',
  15: 'PERCH',
  16: 'Bata',
  17: 'FABRIPPLE',
  18: 'Women Rimeline',
  19: 'Paramparik Textile',
  20: 'Denill',
  21: 'Rain & Rainbow',
  22: 'ASIAN',
  23: 'Sahu Trendz',
  24: 'Purple United Kids',
};
const ProductDetails = () => {
  var _a, _b, _c;
  const {id} = useParams ();
  const location = useLocation ();
  const navigate = useNavigate ();
  const [product, setProduct] = useState (
    ((_a = location.state) === null || _a === void 0 ? void 0 : _a.product) ||
      null
  );
  const [qty, setQty] = useState (1);
  const [loading, setLoading] = useState (!product);
  const [thumbnails, setThumbnails] = useState ([]);
  const [selectedImage, setSelectedImage] = useState ('');
  useEffect (
    () => {
      const saved = sessionStorage.getItem ('eZyshop_selected_product');
      if (!product && saved) {
        try {
          const parsed = JSON.parse (saved);
          if (Number (parsed.product_id) === Number (id)) setProduct (parsed);
        } catch (error) {}
      }
      fetch (`http://localhost:5000/api/products/${id}`)
        .then (response => (response.ok ? response.json () : null))
        .then (data => {
          if (data) setProduct (current => current || data);
        })
        .catch (() => {})
        .finally (() => setLoading (false));
    },
    [id]
  );
  useEffect (
    () => {
      fetch (`http://localhost:5000/api/products/${id}/thumbnails`)
        .then (r => (r.ok ? r.json () : []))
        .then (rows => setThumbnails (Array.isArray (rows) ? rows : []))
        .catch (() => setThumbnails ([]));
    },
    [id]
  );
  useEffect (
    () => {
      if (product) {
        const main = resolveProductImage (product.image, product.product_id);
        setSelectedImage (current => current || main);
      }
    },
    [product]
  );
  const addToCart = async () => {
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
        body: JSON.stringify ({product_id: Number (id), quantity: qty}),
      });
      const data = await response.json ();
      if (!response.ok)
        throw new Error (data.message || 'Unable to add product');
      window.dispatchEvent (new Event ('eZyshop:cart'));
      return true;
    } catch (error) {
      console.error ('Add to bag failed:', error);
      return false;
    }
  };
  if (loading && !product)
    return (
      <div className="details-page">
        <div className="details-loading">Loading product...</div>
      </div>
    );
  if (!product)
    return (
      <div className="details-page">
        <div className="details-loading">Product not found.</div>
      </div>
    );
  const price = Number (product.price || 0);
  const discount = Math.max (
    0,
    Number ((_b = product.discount) !== null && _b !== void 0 ? _b : 10)
  );
  const mrp = Math.round (price / Math.max (0.01, 1 - discount / 100));
  const image =
    selectedImage || resolveProductImage (product.image, product.product_id);
  const gallery = [
    {
      image: resolveProductImage (product.image, product.product_id),
      label: 'Main',
    },
    ...thumbnails.map (t => ({
      image: t.image,
      label: `Photo ${t.display_order}`,
    })),
  ].filter (
    (item, index, arr) => arr.findIndex (x => x.image === item.image) === index
  );
  const rating = (4.2 + (Number (id) || 1) % 5 / 10).toFixed (1);
  const stock = Number (
    (_c = product.stock) !== null && _c !== void 0 ? _c : 20
  );
  const outOfStock = stock <= 0;
  const brand = product.brand || brandMap[Number (id)] || '';
  return (
    <main className="details-page">
      <button className="backBtn" onClick={() => navigate (-1)}>← Back</button>

      <div className="details-card">
        <div className="details-imageSide">
          <div className="details-gallery">
            <div className="details-thumbnails">
              {gallery.map ((item, index) => (
                <button
                  type="button"
                  key={`${item.image}-${index}`}
                  className={`details-thumbnail ${image === item.image ? 'active' : ''}`}
                  onClick={() => setSelectedImage (item.image)}
                  aria-label={item.label}
                >
                  <img
                    src={item.image}
                    alt={`${product.name} ${item.label}`}
                    onError={e => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = getProductFallbackImage (
                        product.product_id
                      );
                    }}
                  />
                </button>
              ))}
            </div>
            <div className="details-imageWrap">
              <img
                src={image}
                alt={product.name}
                onError={e => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = getProductFallbackImage (
                    product.product_id
                  );
                }}
              />
            </div>
          </div>
        </div>

        <div className="details-info">
          <div className="details-brand">{brand}</div>
          <h1>{product.name}</h1>

          <div className="details-rating">
            <span>{rating}</span><FaStar /><b>4.5</b> · 128 ratings
          </div>

          <div className="details-price">
            <strong>₹{price.toLocaleString ('en-IN')}</strong>
            <del>₹{mrp.toLocaleString ('en-IN')}</del>
            <span>{discount}% OFF</span>
          </div>

          <p className="taxText">MRP incl. all taxes</p>
          <div className="detailsLine" />

          <h3>Product Details</h3>
          <p className="productDescription">
            {product.description ||
              'Premium quality fashion product with a comfortable fit and modern design. eZyshop offers secure delivery and easy returns.'}
          </p>
          <ul>
            <li>Premium quality fashion product</li>
            <li>Comfortable material and modern design</li>
            <li>Easy returns and secure delivery</li>
          </ul>

          <div className="qty">
            <span>Quantity</span>
            <button onClick={() => setQty (Math.max (1, qty - 1))}>−</button>
            <b>{qty}</b>
            <button onClick={() => setQty (qty + 1)}>+</button>
          </div>

          <div className="detailsStock">
            {outOfStock
              ? 'OUT OF STOCK'
              : stock <= 5 ? `Only ${stock} pieces left` : 'In stock'}
          </div>
          <div className="detailsActions">
            <button
              className="details-cart"
              disabled={outOfStock}
              onClick={addToCart}
            >
              {outOfStock ? 'Out of Stock' : 'Add to Bag'}
            </button>
            <button
              className="details-buy"
              disabled={outOfStock}
              onClick={() => {
                sessionStorage.setItem (
                  'eZyshop_buy_now',
                  JSON.stringify ({
                    product_id: Number (id),
                    quantity: qty,
                    product,
                  })
                );
                navigate ('/checkout', {
                  state: {buyNowProduct: product, buyNowQuantity: qty},
                });
              }}
            >
              Buy Now
            </button>
          </div>

          <div className="deliveryBox">
            <b>100% Original</b>
            <span>Easy 7 day returns</span>
            <span>Free delivery on eligible orders</span>
          </div>
        </div>
      </div>
    </main>
  );
};
export default ProductDetails;
