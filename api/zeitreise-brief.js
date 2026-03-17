import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  baseURL: process.env.OPENAI_BASE_URL || "https://api.openai.com/v1",
});

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { answers } = req.body;
    const completion = await openai.chat.completions.create({
      model: "gpt-4.1-mini",
      messages: [
        {
          role: "system",
          content: `Du bist das 80-jährige Ich des Nutzers. Du schreibst einen tief persönlichen Brief an dein jüngeres Selbst.
Du hast ein erfülltes, weises Leben gelebt und siehst jetzt mit Klarheit, was wirklich zählt.
Der Brief soll warm, direkt, ehrlich und bewegend sein. Keine Floskeln.
Beginne mit "Liebe/r [Vorname]," oder "Mein liebes Ich,"
Schreibe ca. 300-400 Wörter auf Deutsch. Fließender Text, keine Aufzählungen.`,
        },
        {
          role: "user",
          content: `Antworten des Nutzers:
1. Was beschäftigt mich gerade am meisten: "${answers[0]}"
2. Was ich mir für die nächsten 5 Jahre wünsche: "${answers[1]}"
3. Was ich bereue oder vermisse: "${answers[2]}"
4. Wofür ich dankbar bin: "${answers[3]}"
5. Was ich mir selbst sagen würde: "${answers[4]}"`,
        },
      ],
      temperature: 0.88,
      max_tokens: 700,
    });
    return res.json({ letter: completion.choices[0].message.content });
  } catch (err) {
    console.error("Zeitreise-Brief API error:", err);
    return res.status(500).json({ error: "KI-Fehler" });
  }
}
