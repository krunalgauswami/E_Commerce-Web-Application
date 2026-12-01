import {useEffect, useState} from 'react';
import {FiMail, FiCheck, FiClock} from 'react-icons/fi';
import AdminLayout from './AdminLayout';
import './messages.css';
const API = 'http://localhost:5000/api';
export default function Messages () {
  const token = localStorage.getItem ('adminToken');
  const [messages, setMessages] = useState ([]);
  const [loading, setLoading] = useState (true);
  const [error, setError] = useState ('');
  const load = async () => {
    setLoading (true);
    setError ('');
    try {
      const r = await fetch (`${API}/admin/messages`, {
        headers: {Authorization: `Bearer ${token}`},
      });
      const d = await r.json ();
      if (!r.ok) throw Error (d.message || 'Messages could not be loaded');
      setMessages (Array.isArray (d) ? d : []);
    } catch (e) {
      setError (e.message);
    } finally {
      setLoading (false);
    }
  };
  useEffect (() => {
    load ();
  }, []);
  const markRead = async id => {
    try {
      const r = await fetch (`${API}/admin/messages/${id}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify ({status: 'Read'}),
      });
      const d = await r.json ();
      if (!r.ok) throw Error (d.message || 'Unable to update message');
      setMessages (v =>
        v.map (m => (m.message_id === id ? {...m, status: 'Read'} : m))
      );
    } catch (e) {
      alert (e.message);
    }
  };
  return (
    <AdminLayout
      title="Contact Messages"
      subtitle="Messages sent by customers from the Contact Us page."
    >
      <section className="messagesPage">
        <div className="messagesTop">
          <div>
            <h2>Customer Messages</h2>
            <p>
              {messages.length}
              {' '}
              message
              {messages.length === 1 ? '' : 's'}
              {' '}
              received
            </p>
          </div>
          <button onClick={load}><FiClock /> Refresh</button>
        </div>
        {error && <div className="messageError">{error}</div>}
        {loading
          ? <div className="messageEmpty">Loading messages...</div>
          : !messages.length
              ? <div className="messageEmpty">
                  <FiMail />
                  <strong>No messages yet</strong>
                  <span>
                    When a user sends a message from Contact Us, it will appear here.
                  </span>
                </div>
              : <div className="messageList">
                  {messages.map (m => (
                    <article
                      className={`messageCard ${m.status === 'New' ? 'unread' : ''}`}
                      key={m.message_id}
                    >
                      <div className="messageIcon"><FiMail /></div>
                      <div className="messageBody">
                        <div className="messageHead">
                          <div>
                            <strong>{m.subject}</strong>
                            <span>From {m.name} · {m.email}</span>
                          </div>
                          <span
                            className={`messageStatus ${m.status === 'New' ? 'new' : 'read'}`}
                          >
                            {m.status}
                          </span>
                        </div>
                        <p className="messageText">{m.message}</p>
                        <div className="messageFoot">
                          <span>
                            {new Date (m.created_at).toLocaleString ('en-IN')}
                          </span>
                          {m.status === 'New' &&
                            <button onClick={() => markRead (m.message_id)}>
                              <FiCheck /> Mark as read
                            </button>}
                        </div>
                      </div>
                    </article>
                  ))}
                </div>}
      </section>
    </AdminLayout>
  );
}
