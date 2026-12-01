import {useState} from 'react';
import {GrLocation} from 'react-icons/gr';
import {IoCallOutline, IoMailOpenOutline} from 'react-icons/io5';
import './contactus.css';
const API = 'http://localhost:5000/api';
const ContactUs = () => {
  const [form, setForm] = useState ({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [sent, setSent] = useState (false);
  const [sending, setSending] = useState (false);
  const [error, setError] = useState ('');
  const change = e => setForm (v => ({...v, [e.target.name]: e.target.value}));
  const submit = async event => {
    event.preventDefault ();
    setSending (true);
    setSent (false);
    setError ('');
    try {
      const user = JSON.parse (localStorage.getItem ('user') || 'null');
      const r = await fetch (`${API}/contact`, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify ({
          ...form,
          user_id: (user === null || user === void 0 ? void 0 : user.user_id) ||
            null,
        }),
      });
      const d = await r.json ();
      if (!r.ok) throw Error (d.message || 'Message could not be sent');
      setSent (true);
      setForm ({name: '', email: '', subject: '', message: ''});
    } catch (e) {
      setError (e.message);
    } finally {
      setSending (false);
    }
  };
  return (
    <div className="contactPage">
      <div className="contactInner">
        <h1 className="contactTitle">Contact eZyshop</h1>
        <p className="contactIntro">
          Have a question about an order or cloth sizes? Reach out to us!
        </p>
        <div className="contactGrid">
          <section className="contactInfo">
            <h2>Store Headquarters</h2>
            <div className="contactItem">
              <div className="contactIcon"><GrLocation /></div>
              <div>
                <h4>Store Address</h4>
                <p>
                  518, Indraprasth Complex,
                  <br />
                  Pancheshvar Tower Road, Jamnagar
                </p>
              </div>
            </div>
            <div className="contactItem">
              <div className="contactIcon"><IoCallOutline /></div>
              <div>
                <h4>Contact Number</h4>
                <p>9909967638<br />Mon - Sat, 9:00 AM to 8:00 PM</p>
              </div>
            </div>
            <div className="contactItem">
              <div className="contactIcon"><IoMailOpenOutline /></div>
              <div>
                <h4>Email Inquiries</h4>
                <p>support@eZyshop.com<br />sales@eZyshop.com</p>
              </div>
            </div>
          </section>
          <form className="contactForm" onSubmit={submit}>
            <h2>Send Us a Message</h2>
            <label>Your Name</label>
            <input
              name="name"
              value={form.name}
              onChange={change}
              required
              placeholder="e.g. Shreya"
            />
            <label>Your Email</label>
            <input
              name="email"
              value={form.email}
              onChange={change}
              required
              type="email"
              placeholder="e.g. shreya@example.com"
            />
            <label>Subject</label>
            <input
              name="subject"
              value={form.subject}
              onChange={change}
              required
              placeholder="Order issue, sizing question, etc."
            />
            <label>Message</label>
            <textarea
              name="message"
              value={form.message}
              onChange={change}
              required
              placeholder="Type your message here..."
            />
            <button className="sendButton" type="submit" disabled={sending}>
              {sending ? 'Sending...' : 'Send Message'}
            </button>
            {sent &&
              <p className="contactSuccess">
                Message sent successfully! Admin can now see your message.
              </p>}
            {error && <p className="contactError">{error}</p>}
          </form>
        </div>
      </div>
    </div>
  );
};
export default ContactUs;
