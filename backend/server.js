
const express = require('express');
const cors = require('cors');
require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');

const app = express();
const PORT = 3000;

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

app.use(cors());
app.use(express.json());

app.post('/api/routine', async (req, res) => {
  try {
    const profile = req.body;
    console.log('Received profile:', profile);

    const model = genAI.getGenerativeModel({ model: 'gemini-3.5-flash-lite' });

    const prompt = `You are a skincare expert. Based on this user profile, generate a personalized AM and PM skincare routine.

Profile:
- Skin type: ${profile.skinType}
- Main concern: ${profile.concern}
- Climate: ${profile.climate}
- Lifestyle factors: ${profile.lifestyle?.join(', ')}
- Budget: ${profile.budget}

Respond ONLY with valid JSON in this exact shape, no markdown, no extra text:
{
  "skinType": "string",
  "morning": [{ "product": "string", "ingredients": "string", "reason": "string" }],
  "evening": [{ "product": "string", "ingredients": "string", "reason": "string" }]
}`;

    const result = await model.generateContent(prompt);
    const text = result.response.text();

    // Gemini sometimes wraps JSON in ```json fences — strip them if present
    const cleaned = text.replace(/```json|```/g, '').trim();
    const routine = JSON.parse(cleaned);

    res.json({ routine });

  } catch (err) {
    console.error('Error generating routine:', err);
    res.status(500).json({ error: 'Failed to generate routine' });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});