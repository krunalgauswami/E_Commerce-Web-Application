import React from 'react';
import './aboutus.css';
const Aboutus = () => (
  <main className="aboutPage">
    <div className="aboutCard">
      <span className="aboutEyebrow">ABOUT eZyshop</span>
      <h1>Fashion made <span>easy.</span></h1>
      <p className="aboutLead">
        eZyshop is a simple online fashion store built to make everyday shopping quick, clear and enjoyable.
      </p>
      <div className="aboutGrid">
        <div>
          <h2>Our Mission</h2>
          <p>
            We bring stylish clothing, footwear and accessories together with easy navigation, clear prices, useful filters and reliable order tracking.
          </p>
        </div>
        <div>
          <h2>Why eZyshop?</h2>
          <p>
            Shop by category, brand, colour or discount range and find the product you want without unnecessary steps.
          </p>
        </div>
        <div>
          <h2>Our Promise</h2>
          <p>
            We focus on a smooth shopping experience, secure checkout, transparent delivery charges and easy order status updates.
          </p>
        </div>
      </div>
      <div className="aboutTagline">
        eZyshop — Shop Easy. Shop Smart. Shop Better.
      </div>
    </div>
  </main>
);
export default Aboutus;
