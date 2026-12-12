# Tripzy

An AI agent that plans a group trip from one message, checks the plan against
budget, weather and travel time, and repairs it when something doesn't fit.

Built for the Edvinci AI Hackathon 2026, problem statement PS-04.
**Work in progress.** See [PLAN.md](PLAN.md) for what is done and what is next.

## Run it

Needs Node.js 20.9 or newer.

```
npm install
cp .env.example .env.local
npm run dev
```

Then open http://localhost:3000.

## Checks

```
npm test              # budget, rain, travel-time and made-up-place checks
npm run check:live    # calls the real map, weather and route services
```

## Data

Places and hotels: OpenStreetMap contributors (ODbL), searched through Photon.
Weather: Open-Meteo. Routes: OSRM. Web search: Tavily.

## How AI helped build this

Claude Code was used as a coding assistant to plan the project and write code.
