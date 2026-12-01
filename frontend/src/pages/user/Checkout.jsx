import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "./checkout.css";
import qrDemo from "../../image/eZyshop-payment-qr.png";
const API = "http://localhost:5000/api";
const readBuyNow = () => {
    try {
        const raw = sessionStorage.getItem("eZyshop_buy_now");
        return raw ? JSON.parse(raw) : null;
    }
    catch (error) {
        return null;
    }
};
const Checkout = () => {
    const location = useLocation();
    const savedAddress = localStorage.getItem("eZyshop_address") || "";
    const [address, setAddress] = useState(savedAddress);
    const [payment, setPayment] = useState("COD");
    const [showQR, setShowQR] = useState(false);
    const [qrSeconds, setQrSeconds] = useState(30);
    const [processing, setProcessing] = useState(false);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const [directItem] = useState(() => {
        var _a, _b;
        const saved = readBuyNow();
        const stateProduct = (_a = location.state) === null || _a === void 0 ? void 0 : _a.buyNowProduct;
        const stateQty = (_b = location.state) === null || _b === void 0 ? void 0 : _b.buyNowQuantity;
        return stateProduct ? { ...(saved || {}), product_id: Number(stateProduct.product_id), quantity: Number(stateQty || (saved === null || saved === void 0 ? void 0 : saved.quantity) || 1), product: stateProduct } : saved;
    });
    const [directProduct, setDirectProduct] = useState(() => (directItem === null || directItem === void 0 ? void 0 : directItem.product) || null);
    const [cartItems, setCartItems] = useState([]);
    const [summary, setSummary] = useState({ subtotal: 0, shipping: 0, total: 0 });
    useEffect(() => {
        if (!directProduct || !(directItem === null || directItem === void 0 ? void 0 : directItem.product_id))
            return;
        const subtotal = Number(directProduct.price || 0) * Number(directItem.quantity || 1);
        const shipping = subtotal >= 1000 ? 0 : subtotal > 0 ? 60 : 0;
        setSummary({ subtotal, shipping, total: subtotal + shipping });
    }, [directProduct, directItem]);
    const nav = useNavigate();
    useEffect(() => {
        const token = localStorage.getItem("token");
        if (!token)
            return;
        if (directItem === null || directItem === void 0 ? void 0 : directItem.product_id) {
            const applyProduct = (product) => {
                setDirectProduct(product);
                const subtotal = Number((product === null || product === void 0 ? void 0 : product.price) || 0) * Number(directItem.quantity || 1);
                const shipping = subtotal >= 1000 ? 0 : subtotal > 0 ? 60 : 0;
                setSummary({ subtotal, shipping, total: subtotal + shipping });
            };
            if (directItem.product) {
                applyProduct(directItem.product);
                return;
            }
            fetch(`${API}/products/${directItem.product_id}`)
                .then(async (r) => {
                const data = await r.json();
                if (!r.ok)
                    throw new Error(data.message || "Product could not be loaded");
                return data;
            })
                .then(applyProduct)
                .catch((e) => setError(e.message));
            return;
        }
        fetch(`${API}/cart`, { headers: { Authorization: `Bearer ${token}` } })
            .then(async (r) => {
            const data = await r.json();
            if (!r.ok)
                throw new Error(data.message || "Bag could not be loaded");
            return Array.isArray(data) ? data : [];
        })
            .then((items) => {
            setCartItems(items);
            const subtotal = items.reduce((s, i) => s + Number(i.price || 0) * Number(i.quantity || 0), 0);
            const shipping = subtotal >= 1000 ? 0 : subtotal > 0 ? 60 : 0;
            setSummary({ subtotal, shipping, total: subtotal + shipping });
        })
            .catch((e) => setError(e.message));
    }, [directItem]);
    const orderItems = useMemo(() => (directItem === null || directItem === void 0 ? void 0 : directItem.product_id)
        ? [{ product_id: Number(directItem.product_id), quantity: Number(directItem.quantity || 1) }]
        : cartItems.map((i) => ({ product_id: Number(i.product_id), quantity: Number(i.quantity) })), [directItem, cartItems]);
    const placeOrder = async () => {
        const token = localStorage.getItem("token");
        if (!token) {
            nav("/login");
            return;
        }
        setBusy(true);
        setError("");
        try {
            const r = await fetch(`${API}/orders`, {
                method: "POST",
                headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
                body: JSON.stringify({
                    address: address.trim(),
                    payment_method: payment,
                    items: directItem ? orderItems : undefined
                })
            });
            const text = await r.text();
            let d = {};
            try {
                d = JSON.parse(text);
            }
            catch (error) {
                throw new Error("Server returned an invalid response. Please restart the backend.");
            }
            if (!r.ok)
                throw new Error(d.message || "Order failed");
            sessionStorage.removeItem("eZyshop_buy_now");
            window.dispatchEvent(new Event("eZyshop:cart"));
            nav(`/order-success/${d.order_id}`);
        }
        catch (err) {
            setError(err.message);
            setProcessing(false);
            setShowQR(false);
        }
        finally {
            setBusy(false);
        }
    };
    const submit = async (e) => {
        e.preventDefault();
        if (address.trim().length < 10) {
            setError("Please enter a complete delivery address.");
            return;
        }
        if (!orderItems.length) {
            setError("No product selected.");
            return;
        }
        localStorage.setItem("eZyshop_address", address.trim());
        setError("");
        if (payment === "ONLINE") {
            setQrSeconds(30);
            setProcessing(false);
            setShowQR(true);
            return;
        }
        await placeOrder();
    };
    useEffect(() => {
        if (!showQR || processing)
            return;
        if (qrSeconds <= 0) {
            setProcessing(true);
            placeOrder();
            return;
        }
        const timer = setTimeout(() => setQrSeconds((v) => v - 1), 1000);
        return () => clearTimeout(timer);
    }, [showQR, qrSeconds, processing]);
    const displaySummary = directProduct && (directItem === null || directItem === void 0 ? void 0 : directItem.product_id) ? (() => {
        const subtotal = Number(directProduct.price || 0) * Number(directItem.quantity || 1);
        const shipping = subtotal >= 1000 ? 0 : subtotal > 0 ? 60 : 0;
        return { subtotal, shipping, total: subtotal + shipping };
    })() : summary;
    const savedChoice = savedAddress && address === savedAddress;
    return <main className="checkoutPage">
    <h1>Place Your Order</h1>
    <form onSubmit={submit} className="checkoutCard">
      <h2>Delivery Address</h2>
      {savedAddress && <button type="button" className={`savedAddressChoice ${savedChoice ? "selected" : ""}`} onClick={() => setAddress(savedAddress)}>
        <strong>Use Saved Address</strong><span>{savedAddress}</span>
      </button>}
      <textarea value={address} onChange={(e) => setAddress(e.target.value)} placeholder="House no., street, area, city, state, pincode"/>

      <h2>Payment Method</h2>
      <label><input type="radio" checked={payment === "COD"} onChange={() => setPayment("COD")}/> Cash on Delivery</label>
      <label><input type="radio" checked={payment === "ONLINE"} onChange={() => setPayment("ONLINE")}/> Online Payment</label>

      <div className="checkoutSummary">
        <div><span>Subtotal</span><b>₹{displaySummary.subtotal.toLocaleString("en-IN")}</b></div>
        <div><span>Shipping</span><b>{displaySummary.shipping === 0 ? "FREE" : "₹60"}</b></div>
        <div><span>Total</span><strong>₹{displaySummary.total.toLocaleString("en-IN")}</strong></div>
      </div>

      {directProduct && <div className="buyNowSummary">
        <span>Buying now</span><b>{directProduct.name}</b><span>× {(directItem === null || directItem === void 0 ? void 0 : directItem.quantity) || 1}</span>
        <strong>₹{(Number(directProduct.price || 0) * Number((directItem === null || directItem === void 0 ? void 0 : directItem.quantity) || 1)).toLocaleString("en-IN")}</strong>
      </div>}

      {error && <p className="checkoutError">{error}</p>}
      <button disabled={busy}>{busy ? "Processing..." : "PLACE ORDER"}</button>
    </form>

    {showQR && <div className="qrOverlay">
      <div className="qrCard">
        {!processing && <button type="button" className="qrClose" onClick={() => setShowQR(false)}>×</button>}
        {!processing ? <>
          <h2>Online Payment</h2>
          <p>Scan the QR code to complete your demo payment.</p>
          <div className="qrTimer">{qrSeconds}s</div>
          <img src={qrDemo} alt="eZyshop payment QR code"/>
          <div className="qrProcessingHint">Payment window is open for 30 seconds</div>
        </> : <>
          <div className="processingSpinner"/>
          <h2>Processing...</h2>
          <p>Please wait while we confirm your online payment and place the order.</p>
        </>}
      </div>
    </div>}
  </main>;
};
export default Checkout;
