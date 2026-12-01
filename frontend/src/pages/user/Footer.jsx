import {Link} from 'react-router-dom';
import {useState} from 'react';
import {AiFillFacebook, AiFillInstagram} from 'react-icons/ai';
import {FaTwitter, FaYoutube} from 'react-icons/fa';
import img from '../../image/app.png';
import image from '../../image/play.png';
import './footer.css';
const Footer = () => {
  const [activeStore, setActiveStore] = useState ('');
  return (
    <footer className="siteFooter">
      <div className="footerInner">
        <div className="footerBrand">
          <Link to="/" className="footerLogo">eZy<span>shop</span></Link>
          <p>Simple, stylish and reliable shopping for everyone.</p>
          <div className="socials">
            <AiFillFacebook /><FaTwitter /><FaYoutube /><AiFillInstagram />
          </div>
        </div>

        <div className="footerCol">
          <h3>ONLINE SHOPPING</h3>
          <Link to="/products?category=Men">Men</Link>
          <Link to="/products?category=Women">Women</Link>
          <Link to="/products?category=Kids">Kids</Link>
          <Link to="/products">All Products</Link>
        </div>

        <div className="footerCol">
          <h3>HELP & POLICIES</h3>
          <Link to="/contact">Contact Us</Link>
          <Link to="/faq">FAQ</Link>
          <Link to="/terms">Terms & Conditions</Link>
          <Link to="/privacy">Privacy Policy</Link>
          <Link to="/returns">Returns & Refunds</Link>
        </div>

        <div className="footerApp">
          <h3>EXPERIENCE eZyshop</h3>
          <p>Shop faster on the eZyshop app.</p>
          <div className="storeBadges">
            <button
              type="button"
              aria-label="App Store"
              className={
                activeStore === 'app' ? 'storeBadge active' : 'storeBadge'
              }
              onClick={() => setActiveStore ('app')}
            >
              <img src={img} alt="App Store" />
            </button>
            <button
              type="button"
              aria-label="Google Play"
              className={
                activeStore === 'play' ? 'storeBadge active' : 'storeBadge'
              }
              onClick={() => setActiveStore ('play')}
            >
              <img src={image} alt="Google Play" />
            </button>
          </div>
          <p className="guarantee">
            <b>100% ORIGINAL</b> products • Easy returns • Secure shopping
          </p>
        </div>
      </div>
      <div className="footerBottom">
        <span>© 2026 eZyshop. All rights reserved.</span>
        <span>Developed by Krunal Gauswami</span>
      </div>
    </footer>
  );
};
export default Footer;
