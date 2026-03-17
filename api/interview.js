import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  baseURL: process.env.OPENAI_BASE_URL || "https://api.openai.com/v1",
});

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { question, answer, userName } = req.body;

  if (!question || !answer) {
    return res.status(400).json({ error: "question und answer sind erforderlich" });
  }

  try {
    const name = userName && userName !== "undefined" ? userName : null;
    const greeting = name ? `Der Coachee heißt ${name}.` : "";

    const completion = await openai.chat.completions.create({
      model: "gpt-4.1-mini",
      messages: [
        {
          role: "system",
          content: `Du bist ein warmer, direkter Coaching-Assistent. ${greeting}
Deine Aufgabe: Reagiere kurz und empathisch auf die Antwort des Coachees.
Regeln:
- 1–2 kurze Sätze, maximal 30 Wörter
- Kein "Interessant!" oder "Wow!" oder leere Floskeln
- Keine Folgefrage stellen – das macht die nächste Frage des Interviews
- Direkt, menschlich, manchmal überraschend ehrlich
- Auf Deutsch
- Zeige, dass du wirklich zugehört hast`,
        },
        {
          role: "user",
          content: `Frage an den Coachee: "${question}"\nAntwort: "${answer}"`,
        },
      ],
      temperature: 0.82,
      max_tokens: 80,
    });

    const transition = completion.choices[0].message.content || "";
    return res.json({ transition });
  } catch (err) {
    console.error("Interview transition API error:", err);
    return res.status(500).json({ error: "KI-Fehler", transition: "" });
  }
}
