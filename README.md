# Domino Score Calculator

A responsive scorekeeping app for Domino games. Track every round, follow the score live, and keep the game moving without doing the math by hand.

## Features

- **Bessa mode** — score a two-team game with a 151-point losing threshold and the app's winner-related deduction rules.
- **Regular mode** — play with 2–4 individual players and choose a target score.
- **Round history** — review scores by round and edit the latest round when a correction is needed.
- **Input validation** — round scores must be whole numbers from 0 to 168, inclusive.
- **Game-end feedback** — see a warning on the Bessa team approaching the losing threshold, followed by a winner result and optional celebratory sound.
- **Game controls** — manually end a game, start a new one, or resume an active game.
- **Responsive interface** — use the scoreboard on desktop or mobile.
- **American mode** — shown as coming soon; it is not playable yet.

## Getting started

### Requirements

- Node.js `^20.19.0` or `>=22.12.0`
- npm

### Install and run

```bash
git clone https://github.com/Hany-khedr/domino-calculator.git
cd domino-calculator
npm install
npm run dev
```

Open the local URL printed by Vite in your browser.

## Available commands

| Command | Description |
| --- | --- |
| `npm run dev` | Start the local development server |
| `npm run build` | Create the production build in `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint |
| `npm test` | Run the automated tests |

## Game modes

### Bessa

Create two teams and record both teams' round scores, then select the round winner. The game ends when either team's score reaches 151; that team loses. The scoreboard warns a team when it is within 20 points of losing, with a more urgent style at 10 points or fewer.

### Regular

Add two to four players, enter a target score, then record each round's winner and score. The first player to reach or exceed the target wins.

### Round score limits

Each score entered for an individual round must be a whole number from **0 through 168**. The limit applies when adding a round and when editing the latest round.

## Data and privacy

Game data is stored in the browser:

- The active game is saved in `localStorage`, so it can be resumed later in the same browser.
- Completed-game history is saved in `sessionStorage` and is limited to the current browser session.

Clearing browser storage removes this data.

## Technology

- React
- Vite
- JavaScript and CSS
- Node.js built-in test runner

## Project structure

```text
src/
  components/   Reusable game, scoreboard, round, and layout components
  hooks/        Game state and actions
  pages/        Home, setup, and game screens
  utils/        Score calculation, storage, and history helpers
test/           Automated tests
public/         App icons, manifest, and service worker
```

## Contributing

Issues and pull requests are welcome. Before opening a pull request, run:

```bash
npm test
npm run lint
npm run build
```
