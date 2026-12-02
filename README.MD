# 🍽️ Namaste Delights

A single-page food-ordering web app built with React, with an **AI food assistant** that suggests dishes and plans a day of meals.

**Live demo:** [namaste-delights.vercel.app](https://namaste-delights.vercel.app/)

<!-- Add a screenshot or GIF here once you have one:
![Home page](docs/home.png)
![AI assistant](docs/assistant.gif)
-->

## Features

- **Browse dishes** loaded from a free public API, with search by name and a "Top Rated" filter
- **Menu page** for each dish with expandable categories (more dishes from the same cuisine, top rated)
- **Cart** built with Redux Toolkit (add items, clear cart, item count in the header)
- **"Promoted" label** on highly rated dishes, implemented as a higher-order component
- **Lazy-loaded route** (Grocery) using `React.lazy` and `Suspense`
- **Online/offline indicator** using a custom hook
- **AI food assistant** (see below)

## AI food assistant

A chat panel where you can type things like:

- "Something light for lunch under 30 minutes"
- "Plan my day under 1500 calories"

It replies with dish suggestions or a Breakfast / Lunch / Dinner plan, with a calorie total. Each dish card links to its menu page.

### How it works

```
React chat panel → serverless function (Vercel) → Google Gemini → validated JSON → React
```

1. The browser sends the last few chat messages to `/api/assistant`.
2. The serverless function (`api/assistant.js`) trims and validates the input, loads the dish list itself, and sends Gemini a system prompt containing the menu and strict rules (JSON only, only dishes from the menu).
3. Gemini replies with JSON containing a short message and dish IDs (or a meal plan).
4. **The function treats that reply as untrusted input:** it drops any dish ID that is not on the menu, removes duplicates, limits the number of items, and **calculates the calorie total in code** instead of trusting the model's arithmetic.
5. The browser renders the message, dish cards and the plan.

### Why a serverless function?

An API key placed in React code can be read by anyone through the browser's developer tools. The function keeps the key in an environment variable on the server, so it never reaches the client.

## Tech stack

| Area | Tools |
|---|---|
| UI | React 19, React Router 7, Tailwind CSS 3 |
| State | Redux Toolkit, React Context |
| Build | Parcel 2, Tailwind CLI |
| AI | Google Gemini API |
| Backend | Vercel serverless function (`api/assistant.js`) |
| Data | [DummyJSON Recipes API](https://dummyjson.com/docs/recipes) |
| Testing | Jest, React Testing Library (Babel for the test transform) |
| Language | JavaScript (ES6+) |
| Hosting | Vercel |

## Project structure (key files)

```
api/assistant.js                 Serverless function: input checks, Gemini call, output validation
src/utils/restaurantApi.js       Fetches the recipes API and reshapes it for the UI
src/utils/useRestaurantMenu.js   Hook that loads the data for a menu page
src/utils/cartSlice.js           Redux cart state
src/utils/appStore.js            Redux store
src/utils/UserContext.js         React Context for the user name
.proxyrc.json                    Dev-only proxy: forwards /api to the local function
```

## Running locally

**1. Install and start the frontend**

```bash
npm install
npm start
```

This runs the app on the address Parcel prints (usually `http://localhost:1234`). Everything except the AI assistant works with this alone.

**2. Run the AI assistant locally**

Create a file named `.env.local` in the project root (it is git-ignored):

```
GEMINI_API_KEY=your_key_here
GEMINI_MODEL=model_name_from_google_ai_studio
```

Get a free key from [Google AI Studio](https://aistudio.google.com/). Use the model name that AI Studio currently shows for the free tier, since model names change over time.

Then run the function and the frontend in two terminals:

```bash
npx vercel dev      # runs the serverless function on port 3000
npm start           # runs the frontend; .proxyrc.json forwards /api to port 3000
```

**3. Tests**

```bash
npm test
```

## Deployment

The project is deployed on Vercel. Add `GEMINI_API_KEY` and `GEMINI_MODEL` under *Project Settings → Environment Variables*, then push to GitHub; Vercel rebuilds automatically. In production the page and `/api` are served from the same domain, so the dev proxy is not needed.

## What I learned

- **CORS:** the app originally called Swiggy's private API, which only worked with a CORS browser extension. I replaced it with a public API and wrote a small adapter function that reshapes the new data into the format my components already expected, so I did not have to rewrite them.
- **Keeping secrets off the client:** moving the AI call into a serverless function.
- **Never trusting model output:** validating IDs and doing arithmetic in code.
- **Case-sensitive file names:** Windows ignores letter case in file names, Linux servers do not. This caused a failed Netlify build (`userContext` vs `UserContext`) and a 404 on the function (`Assistant.js` vs `/api/assistant`).
- **Dev vs production:** the dev server does not run serverless functions, so I added a proxy for local development.

## Known limitations

- **No rate limiting** on the AI endpoint; it only limits input size. A production version would add rate limiting.
- **No automated tests for the assistant yet.** The validation logic is a good candidate for unit tests.
- **Prices are generated** from the dish ID, because the recipes API has no prices.
- **Calories are per serving** and come from the recipes API (demo data, not nutritional advice).
- The data is a fixed set of 50 recipes, not real restaurants.
- Free API tiers have usage limits, and the AI can occasionally misread a request.

## Author

**Shubham Kumar** — [GitHub](https://github.com/Shubham1io)
