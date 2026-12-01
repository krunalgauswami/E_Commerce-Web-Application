import React from 'react';
import {NavLink} from 'react-router-dom';
import {IoHomeOutline} from 'react-icons/io5';
import {FaRegUser} from 'react-icons/fa';
import {MdOutlineShoppingCart} from 'react-icons/md';
import {BiCategory} from 'react-icons/bi';
import {IoCheckboxOutline} from 'react-icons/io5';
import {FiMail} from 'react-icons/fi';
import './sidebar.css';
const Sidebar = () => {
  return (
    <nav className="sidebarContainer">
      <NavLink to="/Home">
        {' '} <IoHomeOutline style={{fontSize: '20px'}} /> Home
      </NavLink>

      <NavLink to="/User">
        {' '} <FaRegUser style={{fontSize: '20px'}} /> User
      </NavLink>

      <NavLink to="/Products">
        {' '} <MdOutlineShoppingCart style={{fontSize: '20px'}} /> Products
      </NavLink>

      <NavLink to="/Categories">
        {' '} <BiCategory style={{fontSize: '20px'}} /> Categories
      </NavLink>

      <NavLink to="/Orders">
        {' '} <IoCheckboxOutline style={{fontSize: '20px'}} /> Orders
      </NavLink>
      <NavLink to="/admin/messages">
        <FiMail style={{fontSize: '20px'}} /> Contact Messages
      </NavLink>
    </nav>
  );
};
export default Sidebar;
