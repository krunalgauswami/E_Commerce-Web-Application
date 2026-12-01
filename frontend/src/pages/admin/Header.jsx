import React from 'react';
import './header.css';
import { HiMiniShoppingBag } from "react-icons/hi2";
const Header = () => {
    return (<> 
  
    <div className='headerContainer'>
       <div>
           <h1 className='text'>  <HiMiniShoppingBag style={{ fontSize: '35px', color: '#3e3725' }}/> eZyshop 
          <h1 className='text'>
            <p> 
                 Admin Panel
              </p>
          </h1>
          </h1>
        </div>
        
   </div>
    
    </>);
};
export default Header;
