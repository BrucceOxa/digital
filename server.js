// server.js (CommonJS, funciona en Render sin líos ESM)
const express = require("express");
const app = express();

app.use(express.json());

// CORS simple para que tu web en cPanel pueda llamar a la API
app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*"); // si quieres, luego cámbialo a tu dominio
  res.header("Access-Control-Allow-Methods", "POST,GET,OPTIONS");
  res.header("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.sendStatus(204);
  next();
});

// Salud (para probar que está vivo)
app.get("/", (req, res) => res.type("text/plain").send("API OK"));

// Endpoint del chat
app.post("/api/chat", async (req, res) => {
  try {
    const { messages } = req.body ?? {};
    if (!Array.isArray(messages)) {
      return res.status(400).json({ error: { message: "messages debe ser un arreglo" } });
    }

    const upstream = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`, // <-- se pone en Render (Environment)
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages,
        temperature: 0.3
      })
    });

    const text = await upstream.text();
    let data; try { data = JSON.parse(text); } catch { data = { raw: text }; }
    res.status(upstream.status).json(data);
  } catch (e) {
    res.status(500).json({ error: { message: "Fallo en el servidor", detail: e?.message } });
  }
});

// Render asigna el puerto en PORT
const PORT = process.env.PORT || 10000;
app.listen(PORT, () => console.log(`API escuchando en ${PORT}`));
