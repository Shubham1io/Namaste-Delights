const path = require("path");

require("dotenv").config({
  path: path.resolve(__dirname, "../.env.local")
});

const DISH_URL = "https://dummyjson.com/recipes?limit=50";
const SLOTS = ["Breakfast", "Lunch", "Dinner", "Snack"];

let cache = null; // reused while the function stays warm

// The function loads the dishes itself, so the browser can't tamper with them
const loadDishes = async () => {
  if (cache) return cache;
  const res = await fetch(DISH_URL);
  if (!res.ok) throw new Error("Could not load dishes");
  const { recipes } = await res.json();
  cache = recipes.map((r) => ({
    id: r.id,
    name: r.name,
    image: r.image,
    cuisine: r.cuisine,
    mealType: r.mealType || [],
    calories: r.caloriesPerServing,
    minutes: r.prepTimeMinutes + r.cookTimeMinutes,
    cost: 200 + r.id * 10,
    rating: r.rating,
  }));
  return cache;
};

// Keep only the last few messages, cap their length, convert to Gemini's format
const cleanMessages = (messages) => {
  if (!Array.isArray(messages)) return [];
  const out = messages
    .slice(-6)
    .filter((m) => m && typeof m.text === "string" && m.text.trim())
    .map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.text.slice(0, 300) }],
    }));
  while (out.length && out[0].role === "model") out.shift(); // must start with the user
  return out;
};

const buildSystemPrompt = (dishes) => {
  const menu = dishes
    .map((d) => `${d.id} | ${d.name} | ${d.cuisine} | ${d.mealType.join("/")} | ${d.calories} cal | ${d.minutes} min | ₹${d.cost}`)
    .join("\n");

  return `You are the food assistant for a restaurant app called Namaste Delights.
You can ONLY recommend dishes from this menu (id | name | cuisine | meal types | calories | minutes | cost for two):
${menu}

Rules:
- Reply with JSON only, in exactly this shape:
  {"reply": "short friendly message", "dishIds": [numbers], "plan": null}
  or, when the user asks for a day or meal plan:
  {"reply": "short friendly message", "dishIds": [], "plan": [{"slot": "Breakfast", "dishId": 25}]}
- Use only ids from the menu. Never invent dishes.
- For suggestions, return 1 to 5 dishIds. For a plan, use the slots Breakfast, Lunch, Dinner (and Snack only if asked), one dish each, and respect any calorie target the user gives.
- Do not add up calories yourself; the app does that.
- If the request is not about food or this menu, politely say you can only help with food, with empty dishIds and plan null.
- If nothing on the menu fits, say so honestly with empty dishIds.
- Keep "reply" under 40 words.`;
};

const callGemini = async (system, contents) => {
  const model = process.env.GEMINI_MODEL;
  const key = process.env.GEMINI_API_KEY;
  if (!model || !key) throw new Error("Missing GEMINI_MODEL or GEMINI_API_KEY");

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents,
        generationConfig: { responseMimeType: "application/json", temperature: 0.3 },
      }),
    }
  );
  if (!res.ok) throw new Error(`Gemini error ${res.status}`);
  const data = await res.json();
  return data?.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
};

module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ error: "Use POST" });

  try {
    const contents = cleanMessages(req.body?.messages);
    if (!contents.length || contents[contents.length - 1].role !== "user") {
      return res.status(400).json({ error: "Send at least one user message" });
    }

    const dishes = await loadDishes();
    const byId = new Map(dishes.map((d) => [d.id, d]));
    const raw = await callGemini(buildSystemPrompt(dishes), contents);

    let ai;
    try {
      ai = JSON.parse(raw) ?? {};
    } catch {
      ai = { reply: "Sorry, I couldn't understand that. Try rephrasing.", dishIds: [], plan: null };
    }

    // Never trust the AI's output: keep only ids that really exist
    const reply = typeof ai.reply === "string" ? ai.reply.slice(0, 300) : "";
    const ids = [...new Set((Array.isArray(ai.dishIds) ? ai.dishIds : []).map(Number))];
    const dishesOut = ids.filter((id) => byId.has(id)).slice(0, 5).map((id) => byId.get(id));

    let plan = null;
    if (Array.isArray(ai.plan)) {
      const items = ai.plan
        .filter((p) => p && SLOTS.includes(p.slot) && byId.has(Number(p.dishId)))
        .slice(0, 4)
        .map((p) => ({ slot: p.slot, dish: byId.get(Number(p.dishId)) }));
      if (items.length) {
        // The total is added up by our code, not by the AI
        plan = { items, totalCalories: items.reduce((sum, i) => sum + i.dish.calories, 0) };
      }
    }

    return res.status(200).json({ reply, dishes: dishesOut, plan });
  } catch (err) {
    console.error(err);
    return res.status(502).json({ error: "The assistant is unavailable right now. Please try again." });
  }
};