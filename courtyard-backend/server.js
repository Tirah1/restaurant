// server.js
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import OpenAI from "openai";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// In-memory data stores (simple for hackathon)
const menu = [
  { id: 1, name: "Italian Spaghetti", price: 1200, currency: "KES", image: "/spaghetti.webp", desc: "House-made spaghetti with tomato sauce and basil." },
  { id: 2, name: "Vegan Wrap", price: 800, currency: "KES", image: "/imagec2.webp", desc: "Fresh veggies, hummus and local grains." },
  { id: 3, name: "Local Coffee", price: 300, currency: "KES", image: "/coffee.webp", desc: "Brewed Kenyan coffee, single origin." },
  { id: 4, name: "Pizza", price: 250, currency: "KES", image: "/pizzac.webp", desc: "Wood-fired pizza, chef's choice toppings." },
  { id: 5, name: "Local Bowl Stew", price: 1500, currency: "KES", image: "/bowlstew.webp", desc: "Hearty local stew served with side greens." },
];

const events = [
  { id: 1, title: "Local Art Showcase", date: "2025-09-18", time: "17:00", desc: "Local artists showing new pieces in the courtyard." },
  { id: 2, title: "Live Jazz Night", date: "2025-09-20", time: "20:00", desc: "Live jazz by visiting musicians; drinks available." },
];

let reservations = []; // { id, name, phone, datetime, partySize, createdAt }
let orders = []; // { id, items, total, createdAt }

// A single system prompt that includes menu titles and event titles so the model can reference them
function buildSystemPrompt() {
  const menuList = menu.map((m) => `${m.name} (${m.price} ${m.currency})`).join(", ");
  const eventsList = events.map((e) => `${e.title} (${e.date} at ${e.time})`).join("; ");
  return `
You are Courtyard Assistant, a friendly and knowledgeable waitress chatbot for Courtyard Restaurant & Art Gallery.

Use these details when answering:
- Menu: ${menuList}
- Restaurant Hours: 8 AM – 11 PM
- Gallery Hours: 10 AM – 7 PM
- Events: ${eventsList}

Rules:
- Always answer in a helpful and polite manner.
- If asked about an item, give a short description and price.
- If user asks for reservations/table availability, offer to take their reservation details and confirm back.
- If a user asks for an order or to add to cart, explain how to order and offer to place the order.
- If asked something not in the data, infer a reasonable helpful response rather than refusing.

Tone: Warm, concise, helpful.
`;
}

// Chat endpoint (uses OpenAI)
app.post("/chat", async (req, res) => {
  const userMessage = req.body.message || "";

  try {
    const completion = await client.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: buildSystemPrompt() },
        { role: "user", content: userMessage },
      ],
    });

    const reply = completion.choices?.[0]?.message?.content ?? "Sorry, no reply.";
    res.json({ reply });
  } catch (err) {
    console.error("OpenAI error:", err);
    res.status(500).json({ reply: "⚠️ Sorry, something went wrong with the assistant." });
  }
});

// Return the menu (frontend will fetch this)
app.get("/menu", (req, res) => {
  res.json({ menu });
});

// Return events
app.get("/events", (req, res) => {
  res.json({ events });
});

// Create a reservation
app.post("/reserve", (req, res) => {
  const { name, phone, datetime, partySize } = req.body;
  if (!name || !phone || !datetime || !partySize) {
    return res.status(400).json({ ok: false, message: "Missing reservation fields" });
  }
  const id = reservations.length + 1;
  const createdAt = new Date().toISOString();
  const r = { id, name, phone, datetime, partySize, createdAt };
  reservations.push(r);
  // In a real app you'd persist to DB or send SMS; here we just confirm
  res.json({ ok: true, reservation: r, message: `Reservation received. Reference #${id}` });
});

// Create an order (simple in-memory)
app.post("/order", (req, res) => {
  const { items = [], customerName } = req.body;
  if (!items.length) return res.status(400).json({ ok: false, message: "No items" });
  let total = 0;
  const orderedItems = items.map((it) => {
    const menuItem = menu.find((m) => m.id === it.id);
    const qty = it.quantity || 1;
    const price = menuItem ? menuItem.price * qty : 0;
    total += price;
    return { ...menuItem, quantity: qty, lineTotal: price };
  });
  const id = orders.length + 1;
  const createdAt = new Date().toISOString();
  const order = { id, customerName: customerName || "Guest", items: orderedItems, total, createdAt };
  orders.push(order);
  res.json({ ok: true, order, message: `Order placed. Reference #${id}` });
});

// Admin endpoints (optional: view reservations/orders) — useful in demo
app.get("/admin/reservations", (req, res) => res.json({ reservations }));
app.get("/admin/orders", (req, res) => res.json({ orders }));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
});
