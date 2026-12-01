import {Link} from 'react-router-dom';
import './info-page.css';
const content = {
  faq: {
    title: 'FAQ',
    text: 'Find quick answers about orders, delivery, payments, returns and account support.',
    items: [
      'How do I place an order? Add a product to Bag, open Bag and choose BUY NOW.',
      'How can I track my order? Open Profile and check My Orders.',
      'Can I cancel an order? Contact eZyshop support as early as possible after placing it.',
    ],
  },
  terms: {
    title: 'Terms & Conditions',
    text: 'By using eZyshop, you agree to shop responsibly and provide correct delivery information. Product prices, stock and offers may change without prior notice.',
    items: [
      'Orders are accepted subject to stock availability.',
      'Customers must provide accurate account and delivery details.',
      'Misuse of the website or fraudulent orders may be cancelled.',
    ],
  },
  privacy: {
    title: 'Privacy Policy',
    text: 'eZyshop uses your account and order information only to provide shopping, delivery and support services.',
    items: [
      'We collect name, email, address and order information when needed.',
      'Passwords are stored securely in the database as hashes.',
      'We do not display your password to other users.',
    ],
  },
  returns: {
    title: 'Returns & Refunds',
    text: 'Eligible fashion products can be requested for return according to the order return window and product condition.',
    items: [
      'Keep the product unused and in original condition for eligible returns.',
      'Refund timing depends on the payment method and verification.',
      'Damaged or incorrect products should be reported to support promptly.',
    ],
  },
};
const InfoPage = ({type}) => {
  const c = content[type] || content.faq;
  return (
    <main className="infoPage">
      <div className="infoCard">
        <Link to="/" className="infoBack">← eZyshop Home</Link>
        <span className="infoEyebrow">eZyshop</span>
        <h1>{c.title}</h1>
        <p>{c.text}</p>
        <div className="infoItems">
          {c.items.map ((x, i) => (
            <div key={i}><b>{i + 1}</b><span>{x}</span></div>
          ))}
        </div>
      </div>
    </main>
  );
};
export default InfoPage;
