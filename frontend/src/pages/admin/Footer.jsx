import React from 'react';
import './footer.css';
import { TbCopyrightOff } from "react-icons/tb";
const Footer = () => {
    return (<>
      <div className='footerContainer'>
        <h1>  <TbCopyrightOff style={{ fontSize: '24px' }}/>  CopyRight</h1>
      </div>
    </>);
};
export default Footer;
