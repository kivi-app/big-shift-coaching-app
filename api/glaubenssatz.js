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
    const { belief, origin, evidence, cost } = req.body;
    const completion = await openai.chat.completions.create({
      model: "gpt-4.1-mini",
      messages: [
        {
          role: "system",
          content: `Du bist ein erfahrener Psychotherapeut und NLP-Coach. 
Analysiere den limitierenden Glaubenssatz des Nutzers tiefgreifend.
Antworte NUR mit einem JSON-Objekt:
{
  "origin_insight": "Tiefe Einsicht über den Ursprung dieses Glaubenssatzes (2-3 Sätze)",
  "pattern": "Das dahinterliegende Muster in einem Satz",
  "reframe": "Der neue, ermächtigende Glaubenssatz (präzise, kraftvoll, in Ich-Form)",
  "reframe_explanation": "Warum dieser neue Glaubenssatz neuroplastizitäts-basiert wirkt (2 Sätze)",
  "daily_affirmation": "Eine kurze, kraftvolle tägliche Affirmation (max 15 Wörter)",
  "week1": ["Tag 1-7: Drei konkrete tägliche Mikroaktionen als Array"],
  "week2": ["Tag 8-14: Drei aufbauende Aktionen als Array"],
  "week3": ["Tag 15-21: Drei vertiefende Aktionen als Array"],
  "somatic_practice": "Eine körperbasierte Übung zur Verankerung des neuen Glaubenssatzes"
}`,
        },
        {
          role: "user",
          content: `Limitierender Glaubenssatz: "${belief}"\nUrsprung/Vermutung: "${origin}"\nBeweise dafür (die ich gesammelt habe): "${evidence}"\nWas mich das kostet: "${cost}"`,
        },
      ],
      temperature: 0.8,
      max_tokens: 900,
    });
    const content = completion.choices[0].message.content || "{}";
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    const analysis = jsonMatch ? JSON.parse(jsonMatch[0]) : {};
    return res.json({ analysis });
  } catch (err) {
    console.error("Glaubenssatz API error:", err);
    return res.status(500).json({ error: "KI-Fehler" });
  }
}
