// src/App.jsx
import { useState, useRef, useEffect } from "react";

export default function App() {
  const [messages, setMessages] = useState([
    { role: "assistant", content: "👋 Welcome to Courtyard! Ask me about our menu, events, or make a reservation." }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [cart, setCart] = useState([]);
  const [showReserve, setShowReserve] = useState(false);
  const [reserveData, setReserveData] = useState({ name: "", phone: "", datetime: "", partySize: 2 });
  const messagesRef = useRef();

  // Demo menu + events (replace with backend fetch later)
  const menu = [
    { id: 1, name: "Italian Spaghetti", price: 1200, currency: "KES", desc: "Classic pasta with local herbs.", image: "/spaghetti.webp" },
    { id: 2, name: "Vegan Wrap", price: 800, currency: "KES", desc: "Fresh veggies in a soft wrap.", image: "/imagec2.webp" },
    { id: 3, name: "Local Coffee", price: 300, currency: "KES", desc: "Brewed from local beans.", image: "/coffee.webp" },
    { id: 4, name: "Pizza", price: 250, currency: "KES", desc: "Cheesy wood-fired pizza.", image: "/pizzac.webp" },
    { id: 5, name: "Local Bowl Stew", price: 1500, currency: "KES", desc: "Rich stew served with sides.", image: "/bowlstew.webp" },
  ];

  const events = [
    { id: 1, title: "Local Art Showcase", date: "Sep 18", time: "5 PM", desc: "An exhibition of local artists." },
    { id: 2, title: "Live Jazz Night", date: "Sep 20", time: "8 PM", desc: "An evening of smooth jazz." },
  ];

  // Image map for replies
  const imageMap = {
    "spaghetti": "/spaghetti.webp",
    "vegan wrap": "/imagec2.webp",
    "coffee": "/coffee.webp",
    "pizza": "/pizzac.webp",
    "stew": "/bowlstew.webp",
    "gallery": "/i.webp",
    "jazz": "/entrance.webp",
  };

  // Auto-scroll chat
  useEffect(() => {
    if (messagesRef.current) messagesRef.current.scrollTop = messagesRef.current.scrollHeight;
  }, [messages, loading]);

  const sendMessage = async (msg) => {
    const userInput = msg || input;
    if (!userInput.trim()) return;

    const newMessages = [...messages, { role: "user", content: userInput }];
    setMessages(newMessages);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("http://localhost:5000/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userInput }),
      });
      const data = await res.json();
      setMessages([...newMessages, { role: "assistant", content: data.reply }]);
    } catch (err) {
      setMessages([...newMessages, { role: "assistant", content: "⚠️ Sorry, something went wrong." }]);
    } finally {
      setLoading(false);
    }
  };

  const askAbout = (itemName) => {
    sendMessage(`Tell me more about ${itemName}`);
  };

  // Cart helpers
  const addToCart = (item) => {
    setCart((c) => {
      const found = c.find((x) => x.id === item.id);
      if (found) return c.map((x) => (x.id === item.id ? { ...x, quantity: x.quantity + 1 } : x));
      return [...c, { ...item, quantity: 1 }];
    });
  };

  const clearCart = () => setCart([]);

  // Reservation submit
  const submitReservation = async () => {
    const { name, phone, datetime, partySize } = reserveData;
    if (!name || !phone || !datetime || !partySize) return alert("Fill all fields");

    try {
      const res = await fetch("http://localhost:5000/reserve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(reserveData),
      });
      const data = await res.json();
      setShowReserve(false);
      setMessages((m) => [...m, { role: "assistant", content: `✅ Reservation confirmed: ${data.message}` }]);
      setReserveData({ name: "", phone: "", datetime: "", partySize: 2 });
    } catch {
      setMessages((m) => [...m, { role: "assistant", content: "⚠️ Reservation failed." }]);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-yellow-50 to-orange-100 flex flex-col">
      {/* HERO */}
      <div className="w-full">
        <img src="/outdoorc.webp" alt="Courtyard" className="w-full h-64 md:h-96 object-cover" />
        <div className="relative -mt-24 md:-mt-32 max-w-5xl mx-auto px-4">
          <div className="bg-white/80 backdrop-blur-md shadow-xl rounded-2xl p-6">
            <h1 className="text-2xl md:text-4xl font-bold">Courtyard Kitchen & Art Gallery</h1>
            <p className="mt-1 text-gray-700">Your personal dining & art assistant — browse the menu, check events, or chat below.</p>
          </div>
        </div>
      </div>

      {/* Main */}
      <main className="flex-1 container mx-auto px-4 mt-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* LEFT: Menu + Events */}
          <section className="md:col-span-2 space-y-8">
            {/* Menu */}
            <div className="bg-white rounded-xl shadow p-4">
              <div className="flex justify-between items-center mb-3">
                <h2 className="text-xl font-semibold">Menu</h2>
                <div className="flex items-center gap-2">
                  <button onClick={() => setShowReserve(true)} className="bg-green-600 text-white px-3 py-1 rounded">Reserve a Table</button>
                  <button onClick={clearCart} className="bg-gray-200 px-3 py-1 rounded">Clear Cart</button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {menu.map((item) => (
                  <div key={item.id} className="border rounded-lg p-3 flex flex-col">
                    <img src={item.image} alt={item.name} className="w-full h-36 object-cover rounded" />
                    <div className="flex-1 mt-2">
                      <div className="flex justify-between items-start">
                        <h3 className="font-semibold">{item.name}</h3>
                        <div className="text-sm font-medium">{item.price} {item.currency}</div>
                      </div>
                      <p className="text-sm text-gray-600 mt-1">{item.desc}</p>
                    </div>
                    <div className="flex items-center gap-2 mt-3">
                      <button onClick={() => askAbout(item.name)} className="text-sm bg-yellow-100 px-3 py-1 rounded">Ask about</button>
                      <button onClick={() => addToCart(item)} className="ml-auto bg-green-600 text-white px-3 py-1 rounded">Add to order</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Events */}
            <div className="bg-white rounded-xl shadow p-4">
              <h2 className="text-xl font-semibold mb-3">Upcoming Events</h2>
              <ul className="space-y-2">
                {events.map((e) => (
                  <li key={e.id} className="border rounded p-3 flex justify-between items-center">
                    <div>
                      <div className="font-semibold">{e.title}</div>
                      <div className="text-sm text-gray-600">{e.date} • {e.time}</div>
                      <div className="text-sm text-gray-700 mt-1">{e.desc}</div>
                    </div>
                    <button onClick={() => sendMessage(`I'd like details about the event: ${e.title}`)} className="bg-yellow-100 px-3 py-1 rounded">Details</button>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* RIGHT: Chat + Cart */}
          <aside className="space-y-4">
            {/* Chat */}
            <div className="bg-white rounded-xl shadow p-4 flex flex-col h-[520px]">
              <h3 className="font-semibold mb-2">Chat Assistant</h3>
              <div ref={messagesRef} className="flex-1 overflow-y-auto space-y-3 p-2">
                {messages.map((msg, i) => (
                  <div key={i} className={`${msg.role === "user" ? "text-right" : "text-left"}`}>
                    <div className={`inline-block px-3 py-2 rounded-lg ${msg.role === "user" ? "bg-green-500 text-white" : "bg-yellow-100 text-gray-900"}`}>
                      {msg.content}
                    </div>
                    {msg.role === "assistant" &&
                      Object.keys(imageMap).map(
                        (key) =>
                          msg.content.toLowerCase().includes(key) && (
                            <img key={key} src={imageMap[key]} alt={key} className="mt-2 rounded-lg w-40 shadow-md" />
                          )
                      )}
                  </div>
                ))}
                {loading && <div className="text-left"><div className="inline-block bg-yellow-100 p-2 rounded">Typing...</div></div>}
              </div>
              <div className="mt-3 flex gap-2">
                <input className="flex-1 border rounded px-3 py-2" value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && sendMessage()} placeholder="Ask about menu, events, reservations..." />
                <button onClick={() => sendMessage()} disabled={loading} className="bg-green-600 text-white px-4 rounded">Send</button>
              </div>
            </div>

            {/* Cart */}
            <div className="bg-white rounded-xl shadow p-4">
              <h3 className="font-semibold">Cart</h3>
              {cart.length === 0 ? (
                <p className="text-sm text-gray-600 mt-2">No items yet.</p>
              ) : (
                <div className="mt-2 space-y-2">
                  {cart.map((c) => (
                    <div key={c.id} className="flex items-center justify-between">
                      <div>
                        <div className="font-medium">{c.name}</div>
                        <div className="text-sm text-gray-600">Qty: {c.quantity}</div>
                      </div>
                      <div className="text-sm">{c.price * c.quantity} {c.currency}</div>
                    </div>
                  ))}
                  <div className="mt-3 flex gap-2">
                    <button onClick={() => alert("Order placed!")} className="bg-green-600 text-white px-3 py-1 rounded">Place Order</button>
                    <button onClick={clearCart} className="bg-gray-200 px-3 py-1 rounded">Clear</button>
                  </div>
                </div>
              )}
            </div>
          </aside>
        </div>
      </main>

      {/* Reservation Modal */}
      {showReserve && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40">
          <div className="bg-white rounded-lg p-6 w-full max-w-md shadow-lg">
            <h3 className="text-lg font-semibold">Reserve a table</h3>
            <div className="mt-3 space-y-2">
              <input value={reserveData.name} onChange={(e) => setReserveData({ ...reserveData, name: e.target.value })} className="w-full border rounded px-3 py-2" placeholder="Your name" />
              <input value={reserveData.phone} onChange={(e) => setReserveData({ ...reserveData, phone: e.target.value })} className="w-full border rounded px-3 py-2" placeholder="Phone number" />
              <input value={reserveData.datetime} onChange={(e) => setReserveData({ ...reserveData, datetime: e.target.value })} type="datetime-local" className="w-full border rounded px-3 py-2" />
              <input value={reserveData.partySize} onChange={(e) => setReserveData({ ...reserveData, partySize: e.target.value })} type="number" min="1" className="w-full border rounded px-3 py-2" placeholder="Party size" />
            </div>
            <div className="mt-4 flex justify-end gap-2">
              <button onClick={() => setShowReserve(false)} className="px-3 py-1 rounded bg-gray-200">Cancel</button>
              <button onClick={submitReservation} className="px-3 py-1 rounded bg-green-600 text-white">Confirm</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
