
const express = require("express");

const app = express();
app.use(express.json());

app.get("/", (req, res) => {
  res.send("ADITYA JARVIS Backend is Online!");
});

app.post("/ask", async (req, res) => {
  try {
    const message = req.body.message;
    const apiKey = process.env.GEMINI_API_KEY;

    if (!message || typeof message !== "string") {
      return res.status(400).json({
        reply: "अपना सवाल बताइए।"
      });
    }

    if (!apiKey) {
      return res.status(500).json({
        reply: "Gemini API Key सेट नहीं है।"
      });
    }

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1/interactions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey
        },
        body: JSON.stringify({
          model: "gemini-3.5-flash-lite",
          input: message,
          store: false
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error("Gemini error:", data);
      return res.status(502).json({
        reply: "AI से जवाब नहीं मिल पाया। थोड़ी देर बाद कोशिश करें।"
      });
    }

    const reply = (data.steps || [])
      .filter(step => step.type === "model_output")
      .flatMap(step => step.content || [])
      .filter(item => item.type === "text")
      .map(item => item.text)
      .join("\n");

    res.json({
      reply: reply || "मुझे जवाब नहीं मिला।"
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      reply: "JARVIS सर्वर में समस्या हुई।"
    });
  }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log("ADITYA JARVIS running on port " + PORT);
});
