// server.js
const express = require("express");
const app = express();

app.use(express.json());

// --- CORS sencillo (puedes cambiar "*" por tu dominio de cPanel cuando todo funcione) ---
app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*"); // ej.: "https://tu-dominio.com"
  res.header("Access-Control-Allow-Methods", "POST,GET,OPTIONS");
  res.header("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.sendStatus(204);
  next();
});

// Health (para probar rápido en el navegador)
app.get("/", (_req, res) => res.type("text/plain").send("API OK"));

// Evita 404 si alguien hace GET a /api/chat (tu front debe usar POST)
app.get("/api/chat", (_req, res) => {
  res.status(405).type("text/plain").send("Use POST /api/chat");
});

// Endpoint real
app.post("/api/chat", async (req, res) => {
  try {
    const { messages } = req.body ?? {};
    if (!Array.isArray(messages)) {
      return res.status(400).json({ error: { message: "'messages' debe ser un arreglo" } });
    }

    const upstream = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`, // << PÓNLA EN RENDER (Environment)
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages,
        temperature: 0.3
      })
    });

    const text = await upstream.text();
    let data;
    try { data = JSON.parse(text); } catch { data = { raw: text }; }
    res.status(upstream.status).json(data);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: { message: "Fallo en el servidor", detail: e?.message } });
  }
});

// Render usa PORT
const PORT = process.env.PORT || 10000;
app.listen(PORT, () => console.log(`API escuchando en puerto ${PORT}`));
