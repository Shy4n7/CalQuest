# CalQuest

**A web app that teaches limits, derivatives and integrals with interactive graphs and short quizzes, then applies them to astrophysics.**

[Live demo](https://calquest.vercel.app) (lessons, graphs and quizzes work; login needs the backend running locally)

![Slope visualizer with a movable tangent line](docs/slope-visualizer.png)

## Features

- **Interactive graphs** for slopes, areas under a curve, limits, orbits and escape velocity
- **Lessons in three steps**: a short explanation, a graph to explore, then a quiz with hints
- **Astrophysics tools**: redshift, parallax, Kepler and Hubble calculators, plus gravity well and black hole views
- **Backend API** with accounts, 30 graded lessons, XP, streaks, achievements and a leaderboard

## How it works

```mermaid
flowchart LR
    A[React app] --> B[Lesson, graph and quiz]
    A -->|Login and leaderboard| C[Express API]
    C --> D[(SQLite via Prisma)]
    C -.->|Optional cache| E[(Redis)]
```

The maths functions, such as numerical derivatives, integration and limits, are in `src/utils/calculus.js`.

## Tech stack

**Frontend:** React 18, Vite, Tailwind CSS, Plotly.js, Three.js, Framer Motion, Zustand

**Backend:** Node.js, Express, TypeScript, Prisma, SQLite, Socket.IO, Zod

## How to run

You need Node.js 20 or newer.

```bash
git clone https://github.com/Shy4n7/CalQuest.git
cd CalQuest
npm install
npm run dev
```

Open `http://localhost:3000`. This is enough for the lessons, graphs and quizzes.

### Backend (for accounts and the leaderboard)

In a second terminal:

```bash
cd backend
npm install
cp .env.example .env
npx prisma generate
npx prisma migrate deploy
npm run prisma:seed
npm run dev
```

Sign in with a demo account: `einstein@calquest.com` / `password123`. Change the two JWT secrets in `.env` before any real use.

Without Redis, the API still works but prints connection errors.

### Run the tests

```bash
node src/utils/calculus.test.js
```

## Limitations

- **The dashboard's name, level and progress are sample values**, not real user data.
- **Quiz results are not saved to your account.** The app and the API use different lesson IDs.
- The API address is fixed to `localhost`, so login does not work on the live demo.
- "Power Rule" and some astrophysics features are marked as locked or coming soon.
- Only the maths functions have automated tests.

## What I learned

- Moving a point and watching the tangent line change explains a derivative better than a formula alone.
- How to approximate derivatives, integrals and limits numerically, and handle invalid input.
- The frontend and backend need an agreed set of IDs and data shapes from the start.
- Type checks find real bugs, such as treating a JSON string as an object.

## License

[MIT](LICENSE)
