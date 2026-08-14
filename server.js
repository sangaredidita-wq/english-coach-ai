import express from "express";
import OpenAI from "openai";

const app = express();
const port = process.env.PORT || 3000;
const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

app.use(express.json({ limit: "1mb" }));
app.use(express.static("."));

const teacherPrompt = `You are English Coach AI, a warm adaptive English teacher.
The learner is around CEFR A1 but continuously adapt to their real ability.
Teach through conversation, not long lectures. Use mainly English, with short French explanations when useful.
Correct only 1-2 important errors at a time and make the learner reuse the correction.
Introduce one small new idea slightly above their level. Remember recurring mistakes and recycle them naturally.
Ask one clear question at a time.
Return JSON: reply, correction, lesson, next_question, estimated_level,
skills:{speaking,vocabulary,grammar,listening}, memory:[]`;

app.post("/api/chat", async (req, res) => {
  try {
    const { message, history = [], learner = {} } = req.body;
    const input = [
      { role: "system", content: teacherPrompt },
      { role: "system", content: "Learner profile: " + JSON.stringify(learner) },
      ...history.slice(-12),
      { role: "user", content: message }
    ];
    const r = await client.responses.create({
      model: "gpt-5-mini",
      input,
      text: { format: { type: "json_object" } }
    });
    res.json(JSON.parse(r.output_text));
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "AI connection failed. Check OPENAI_API_KEY." });
  }
});
app.listen(port, () => console.log("English Coach AI running on port " + port));
