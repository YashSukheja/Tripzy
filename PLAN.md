# Tripzy: build plan

**Hackathon:** Edvinci AI Hackathon 2026, PS-04 (track: Open innovation)
**Deadline:** Sunday 13 December 2026, 9:00 pm IST. Target: submitted by 7:30 pm.

## The product

One person always ends up organising the group trip. They type one message, such as
"2 days from Mumbai, 6 people, ₹3,000 each, next weekend, two are vegetarian".
The agent plans it, checks it against budget, weather and travel time, fixes what
fails, and hands back a plan the group can use.

**What makes it different:** it checks its own plan with code and repairs it in front of you.

## How a request flows

1. Understand the request, and ask if something important is missing
2. Show a plan of the steps
3. Call tools: location, weather, places, routes, web search
4. Build the itinerary and costs
5. Check budget, rain and travel time in code
6. If a check fails, replan, show what changed and why (up to 3 tries)
7. Show the finished trip
8. Ask for approval before anything is shared

## Technology

| Part | Choice | Backup |
|---|---|---|
| App | Next.js + TypeScript, hosted on Netlify | - |
| Animation | Motion | CSS |
| AI | Gemini free tier | Groq free tier |
| Weather | Open-Meteo, no key | Tell the user it is unavailable |
| Places and hotels | OpenStreetMap through Photon | Tell the user the map is unavailable |
| Routes | OSRM, no key | Straight-line estimate, labelled as one |
| Web search | Tavily free tier | Continue without it and say so |
| Saved preferences | The user's browser, no database | - |

Prices are labelled as estimates, show a source where there is one, and can be edited.

## Phases

### Phase 0: Setup (you, about 30 min)
- [ ] Log in to Edvinci and confirm you are registered
- [ ] Create free Gemini, Groq and Tavily keys; put them in `.env.local` yourself
- [ ] Create a public GitHub repo
- [ ] Choose the real friend, and ask how long planning their last trip took

### Phase 1: Foundation (45 min)
- [x] New Next.js project, folder structure, `.env.example`
- [x] Basic page with the request form
- [ ] Put it live early so deployment problems show up now
- **Done when:** the live link opens

### Phase 2: Travel tools and checks (1.5 h)
- [x] Location, weather, places and routes tools
- [x] Web search tool (still needs a key to test)
- [x] Budget, rain, travel-time and made-up-place checks in plain code, with tests
- **Done when:** each tool returns real data and the tests pass

### Phase 3: The agent (2 h)
- [ ] Understand the request, show the plan, call tools, build the trip
- [ ] Automatic replanning when a check fails
- [ ] Approval step, retries, and a clean stop when it cannot continue
- **Done when:** one message produces a checked trip, live on screen

### Phase 4: Interface and animation (2 h)
- [ ] Landing screen with example requests
- [ ] Live timeline: each tool appears, runs, then succeeds or fails
- [ ] Map with an animated route, day cards, budget meter
- [ ] "What changed" animation when the agent replans
- [ ] Works on phones, and respects the reduced-motion setting
- **Done when:** it looks finished on a laptop and a phone

### Phase 5: Finished results (1 h)
- [ ] PDF, calendar file and cost split
- [ ] WhatsApp message, opened only after approval
- **Done when:** every file opens correctly

### Phase 6: Extra features (1 h, only if on time)
- [ ] Change the trip by chat: "make it cheaper"
- [ ] Rain backup plan
- [ ] Saved preferences, with a button to clear them
- [ ] English and Hindi

### Phase 7: Testing (1 h)
- [ ] The judges' four tests on the live app
- [ ] 8 test trips, with the real score recorded
- **Done when:** the main trip works three times in a row

### Phase 8: README, video, submit (1.5 h)
- [ ] README: user, task, time comparison, setup, libraries, how AI coding help was used
- [ ] Record the video (up to 3 minutes) and submit
- **Done when:** the form is submitted and all links open in a private window

## Cut order if we run late

Hindi, then saved preferences, then rain backup, then chat changes.
Never cut: replanning, approval, failure handling, testing.

## Commits

One commit per working piece, made when it is finished, with a clear message.
Commits are authored by the project owner. Real times only, no backdating.
AI coding help is disclosed in the README, as the rules require. Keys are never committed.
