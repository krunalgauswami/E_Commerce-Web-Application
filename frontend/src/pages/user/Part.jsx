import {NavLink} from 'react-router-dom';
import './part.css';
const Part = () => (
  <nav className="partContainer">
    <NavLink to="/">Home</NavLink>
    <NavLink to="/products?category=Men">Men</NavLink>
    <NavLink to="/products?category=Women">Women</NavLink>
    <NavLink to="/products?category=Kids">Kids</NavLink>
    <NavLink to="/products">All Products</NavLink>
    <NavLink to="/about">About Us</NavLink>
    <NavLink to="/contact">Contact Us</NavLink>
  </nav>
);
export default Part;
