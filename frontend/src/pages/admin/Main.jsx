import React from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';
import Sidebar from './Sidebar';
import Home from '../admin/Home';
import User from '../admin/User';
import Products from '../admin/Products';
import Categories from '../admin/Categories';
import Orders from '../admin/Orders';
const Main = () => {
    return (<>
    <BrowserRouter> 
        <Header />  
     <div style={{ display: 'flex' }}>
      <Sidebar />

     <Routes>
             <Route path="/*" element={<Home />}/>
             <Route path="/User" element={<User />}/>
             <Route path="/Products" element={<Products />}/>
             <Route path="/Categories" element={<Categories />}/>
             <Route path="/Orders" element={<Orders />}/>
    </Routes>
     </div>

      <Footer />
   </BrowserRouter>
    </>);
};
export default Main;
