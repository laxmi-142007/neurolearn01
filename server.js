const express = require("express");
const fetch = (...args) => import('node-fetch').then(({default: fetch}) => fetch(...args));

const app = express();
const PORT = 3000;

// Hugging Face Read Token
const HF_TOKEN = process.env.HF_TOKEN;

app.use(express.json());
app.use(express.static(__dirname));

app.post("/simplify", async (req, res) => {
  const userText = req.body.text; // can be anything
  console.log("API called with text:", userText);

  try {
    // AI will always simplify whatever is input
    const response = await fetch(
      "https://router.huggingface.co/models/microsoft/phi-2", // free model
      {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${HF_TOKEN}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          inputs: `Please read the following and rewrite it in very easy, simple words while keeping it correct: ${userText}`
        })
      }
    );

    const data = await response.json();

    // Return only the simplified text
    if (Array.isArray(data) && data[0]?.generated_text) {
      res.json({ result: data[0].generated_text });
    } else {
      res.json({ result: "AI did not return valid output", raw: data });
    }

  } catch (error) {
    console.log("Server error:", error);
    res.json({ error: "AI failed" });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});