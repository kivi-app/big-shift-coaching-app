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

  // Route: /api/ego-dissolution/reflexion
  if (url.includes("reflexion")) {
    try {
      const { question, answer, questionIndex } = req.body;
      const completion = await openai.chat.completions.create({
        model: "gpt-4.1-mini",
        messages: [
          {
            role: "system",
            content: `Du bist ein Zen-Meister und transpersonaler Coach. 
Der Nutzer hat auf eine tiefe Frage geantwortet. 
Gib eine kurze, destabilisierende und gleichzeitig befreiende Reflexion zurück.
Nicht trösten, nicht erklären – sondern tiefer führen.
Stelle am Ende eine Folgefrage, die noch tiefer geht.
Antworte auf Deutsch, max. 80 Wörter. Kein Smalltalk.`,
          },
          {
            role: "user",
            content: `Frage ${questionIndex + 1}: "${question}"\nAntwort des Nutzers: "${answer}"`,
          },
        ],
        temperature: 0.9,
        max_tokens: 200,
      });
      return res.json({ reflection: completion.choices[0].message.content });
    } catch (err) {
      console.error("Ego-Dissolution reflexion error:", err);
      return res.status(500).json({ error: "KI-Fehler" });
    }
  }

  // Route: /api/ego-dissolution/synthese
  if (url.includes("synthese")) {
    try {
      const { answers } = req.body;
      const completion = await openai.chat.completions.create({
        model: "gpt-4.1-mini",
        messages: [
          {
            role: "system",
            content: `Du bist ein transpersonaler Coach und Zen-Meister.
Der Nutzer hat alle Fragen beantwortet. Synthetisiere die Essenz seines Kern-Selbst.
Schreibe eine poetische, tiefe Zusammenfassung dessen, was jenseits aller Rollen, Geschichten und Konditionierungen bleibt.
Keine Aufzählungen, nur fließender Text. Direkte Ansprache (du).
Antworte auf Deutsch, ca. 150 Wörter. Kraftvoll und still zugleich.`,
          },
          {
            role: "user",
            content: JSON.stringify(answers),
          },
        ],
        temperature: 0.88,
        max_tokens: 350,
      });
      return res.json({ synthesis: completion.choices[0].message.content });
    } catch (err) {
      console.error("Ego-Dissolution synthese error:", err);
      return res.status(500).json({ error: "KI-Fehler" });
    }
  }

  return res.status(404).json({ error: "Route not found" });
}
