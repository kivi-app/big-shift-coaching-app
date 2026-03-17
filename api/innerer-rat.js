import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  baseURL: process.env.OPENAI_BASE_URL || "https://api.openai.com/v1",
});

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const url = req.url || "";

  // Route: /api/innerer-rat/persoenlichkeiten
  if (url.includes("persoenlichkeiten")) {
    try {
      const { problem } = req.body;
      const completion = await openai.chat.completions.create({
        model: "gpt-4.1-mini",
        messages: [
          {
            role: "system",
            content: `Du bist ein weiser Berater, der für jedes Problem die perfekten Ratgeber auswählt.
Wähle 5 Persönlichkeiten aus – 3 direkte Experten und 2 überraschende Querdenker aus anderen Bereichen.
Antworte NUR mit einem JSON-Array:
[
  {
    "name": "Vollständiger Name",
    "role": "Kurze Beschreibung (max 8 Wörter)",
    "category": "expert" oder "wildcard",
    "reason": "Warum genau diese Person für dieses Problem (1 Satz)",
    "emoji": "Ein passendes Emoji"
  }
]`,
          },
          {
            role: "user",
            content: `Mein Problem/Frage: "${problem}"`,
          },
        ],
        temperature: 0.85,
        max_tokens: 600,
      });
      const content = completion.choices[0].message.content || "[]";
      const jsonMatch = content.match(/\[[\s\S]*\]/);
      const personalities = jsonMatch ? JSON.parse(jsonMatch[0]) : [];
      return res.json({ personalities });
    } catch (err) {
      console.error("Innerer Rat API error:", err);
      return res.status(500).json({ error: "KI-Fehler" });
    }
  }

  // Route: /api/innerer-rat/rat
  if (url.includes("rat")) {
    try {
      const { problem, personality } = req.body;
      const completion = await openai.chat.completions.create({
        model: "gpt-4.1-mini",
        messages: [
          {
            role: "system",
            content: `Du bist ${personality.name} – ${personality.role}.
Gib deinen authentischen Rat zu dem Problem. Sprich in der ersten Person, im Stil dieser Persönlichkeit.
Sei konkret, direkt und echt. Kein Smalltalk. Max. 120 Wörter.`,
          },
          {
            role: "user",
            content: `Problem: "${problem}"`,
          },
        ],
        temperature: 0.88,
        max_tokens: 250,
      });
      return res.json({ advice: completion.choices[0].message.content });
    } catch (err) {
      console.error("Rat API error:", err);
      return res.status(500).json({ error: "KI-Fehler" });
    }
  }

  return res.status(404).json({ error: "Route not found" });
}
