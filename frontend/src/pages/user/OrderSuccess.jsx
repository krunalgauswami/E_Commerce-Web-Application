import {useNavigate, useParams} from 'react-router-dom';
import './checkout.css';
const OrderSuccess = () => {
  const {id} = useParams ();
  const nav = useNavigate ();
  return (
    <main className="checkoutPage">
      <div className="checkoutCard" style={{textAlign: 'center'}}>
        <div style={{fontSize: 60, color: '#ff3f6c'}}>✓</div>
        <h1>Order Placed Successfully</h1>
        <p>Your eZyshop order <b>#{id}</b> has been placed.</p>
        <div className="successActions">
          <button onClick={() => nav (`/orders`)}>VIEW MY ORDERS</button>
          <button onClick={() => nav ('/products')}>CONTINUE SHOPPING</button>
        </div>
      </div>
    </main>
  );
};
export default OrderSuccess;
