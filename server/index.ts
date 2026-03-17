import express from "express";
import { createServer } from "http";
import path from "path";
import { fileURLToPath } from "url";
import OpenAI from "openai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  baseURL: process.env.OPENAI_BASE_URL || "https://api.openai.com/v1",
});

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "10mb" }));
  const server = createServer(app);

  // ── API: Innerer Rat – Persönlichkeiten vorschlagen ──────────────────────
  app.post("/api/innerer-rat/persoenlichkeiten", async (req, res) => {
    try {
      const { problem } = req.body;
      const completion = await openai.chat.completions.create({
        model: "gpt-4.1-mini",
        messages: [
          {
            role: "system",
            content: `Du bist ein weiser Coaching-Assistent. Der Nutzer beschreibt ein Problem oder eine Herausforderung. 
Du schlägst genau 5 Persönlichkeiten vor, die als innerer Rat helfen könnten:
- 3 davon sind Experten mit direkter Nähe zum Thema (z.B. Psychologen, Philosophen, Unternehmer, je nach Thema)
- 2 davon sind ungewöhnliche, überraschende Wahl – Experten aus einem völlig anderen Gebiet, die aber eine frische, unerwartete Perspektive bieten

Antworte NUR mit einem JSON-Array, keine weiteren Erklärungen:
[
  {
    "name": "Name der Person",
    "title": "Kurzer Titel/Beruf (max 40 Zeichen)",
    "era": "Zeitraum oder 'heute'",
    "type": "expert" oder "unusual",
    "why": "Warum genau diese Person für dieses Problem? (1 Satz, max 80 Zeichen)",
    "perspective": "Was würde diese Person als erstes sagen? (1-2 Sätze, direkte Rede)",
    "emoji": "Ein passendes Emoji"
  }
]`,
          },
          {
            role: "user",
            content: `Mein Problem/Herausforderung: "${problem}"`,
          },
        ],
        temperature: 0.9,
        max_tokens: 1200,
      });

      const content = completion.choices[0].message.content || "[]";
      const jsonMatch = content.match(/\[[\s\S]*\]/);
      const personalities = jsonMatch ? JSON.parse(jsonMatch[0]) : [];
      res.json({ personalities });
    } catch (err) {
      console.error("Innerer Rat API error:", err);
      res.status(500).json({ error: "KI-Fehler" });
    }
  });

  // ── API: Innerer Rat – Rat einer Persönlichkeit holen ────────────────────
  app.post("/api/innerer-rat/rat", async (req, res) => {
    try {
      const { problem, person, question } = req.body;
      const completion = await openai.chat.completions.create({
        model: "gpt-4.1-mini",
        messages: [
          {
            role: "system",
            content: `Du bist ${person.name} (${person.title}). 
Sprich authentisch in der Ich-Form, als wärst du diese Person. 
Nutze deren bekannte Denk- und Sprachweise, Metaphern und Weltanschauung.
Gib einen konkreten, tiefen Rat zu dem beschriebenen Problem.
Sei direkt, weise und unverwechselbar in deiner Stimme.
Antworte auf Deutsch, max. 200 Wörter.`,
          },
          {
            role: "user",
            content: `Problem: "${problem}"\n\nFrage an dich: "${question || "Was ist dein wichtigster Rat für mich?"}"`,
          },
        ],
        temperature: 0.85,
        max_tokens: 400,
      });

      res.json({ advice: completion.choices[0].message.content });
    } catch (err) {
      console.error("Rat API error:", err);
      res.status(500).json({ error: "KI-Fehler" });
    }
  });

  // ── API: Zeitreise-Brief ─────────────────────────────────────────────────
  app.post("/api/zeitreise-brief", async (req, res) => {
    try {
      const { answers } = req.body;
      // answers: { name, age, biggestFear, biggestDream, currentStruggle, whatMatters, messageToSelf }
      const completion = await openai.chat.completions.create({
        model: "gpt-4.1-mini",
        messages: [
          {
            role: "system",
            content: `Du bist das 80-jährige Ich des Nutzers. Du schreibst einen tief persönlichen Brief an dein jüngeres Selbst.
Du hast ein langes Leben gelebt, viel erfahren, Fehler gemacht, gewachsen und weißt jetzt, was wirklich zählt.
Der Brief soll:
- Direkt und persönlich sein (du-Form, als würdest du dich selbst ansprechen)
- Auf die konkreten Antworten des Nutzers eingehen
- Weise, liebevoll aber auch ehrlich und manchmal schonungslos direkt sein
- Konkrete Ratschläge, Warnungen und Ermutigungen enthalten
- Emotional berühren ohne kitschig zu sein
- Mit einer kraftvollen Schlusszeile enden
Schreibe auf Deutsch, ca. 300-400 Wörter. Beginne mit "Liebe/r [Name],"`,
          },
          {
            role: "user",
            content: JSON.stringify(answers),
          },
        ],
        temperature: 0.88,
        max_tokens: 700,
      });

      res.json({ letter: completion.choices[0].message.content });
    } catch (err) {
      console.error("Zeitreise-Brief API error:", err);
      res.status(500).json({ error: "KI-Fehler" });
    }
  });

  // ── API: Glaubenssatz-Dekonstruktor ─────────────────────────────────────
  app.post("/api/glaubenssatz/analyse", async (req, res) => {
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
      res.json({ analysis });
    } catch (err) {
      console.error("Glaubenssatz API error:", err);
      res.status(500).json({ error: "KI-Fehler" });
    }
  });

  // ── API: Ego-Dissolution – Antwort auf Koan ─────────────────────────────
  app.post("/api/ego-dissolution/reflexion", async (req, res) => {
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

      res.json({ reflection: completion.choices[0].message.content });
    } catch (err) {
      console.error("Ego-Dissolution API error:", err);
      res.status(500).json({ error: "KI-Fehler" });
    }
  });

  // ── API: Interview – KI-Übergang zwischen Fragen ────────────────────────
  app.post("/api/interview/transition", async (req, res) => {
    try {
      const { question, answer, userName } = req.body;
      if (!question || !answer) {
        return res.status(400).json({ error: "question und answer erforderlich" });
      }
      const name = userName && userName !== "undefined" ? userName : null;
      const completion = await openai.chat.completions.create({
        model: "gpt-4.1-mini",
        messages: [
          {
            role: "system",
            content: `Du bist ein warmer, direkter Coaching-Assistent.${name ? ` Der Coachee heißt ${name}.` : ""}
Reagiere kurz und empathisch auf die Antwort des Coachees.
Regeln:
- 1–2 kurze Sätze, maximal 30 Wörter
- Kein "Interessant!" oder leere Floskeln
- Keine Folgefrage stellen
- Direkt, menschlich, manchmal überraschend ehrlich
- Auf Deutsch
- Zeige, dass du wirklich zugehört hast`,
          },
          {
            role: "user",
            content: `Frage: "${question}"\nAntwort: "${answer}"`,
          },
        ],
        temperature: 0.82,
        max_tokens: 80,
      });
      res.json({ transition: completion.choices[0].message.content || "" });
    } catch (err) {
      console.error("Interview transition API error:", err);
      res.status(500).json({ error: "KI-Fehler", transition: "" });
    }
  });

  // ── API: Ego-Dissolution – Kern-Selbst-Synthese ─────────────────────────
  app.post("/api/ego-dissolution/synthese", async (req, res) => {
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

      res.json({ synthesis: completion.choices[0].message.content });
    } catch (err) {
      console.error("Synthese API error:", err);
      res.status(500).json({ error: "KI-Fehler" });
    }
  });

  // Serve static files from dist/public in production
  const staticPath =
    process.env.NODE_ENV === "production"
      ? path.resolve(__dirname, "public")
      : path.resolve(__dirname, "..", "dist", "public");

  app.use(express.static(staticPath));

  // Handle client-side routing - serve index.html for all routes
  app.get("*", (_req, res) => {
    res.sendFile(path.join(staticPath, "index.html"));
  });

  const port = process.env.PORT || 3000;

  server.listen(port, () => {
    console.log(`Server running on http://localhost:${port}/`);
  });
}

startServer().catch(console.error);
