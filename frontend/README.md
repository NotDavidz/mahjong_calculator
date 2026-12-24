# Riichi Calculator app

The Expo (React Native) app for Android and the web. See the [main README](../README.md) for the whole project.

```bash
npm install
npm start          # then press "a" for Android or "w" for web
```

| Command | What it does |
| --- | --- |
| `npm run web` | Start the web version |
| `npm run build:web` | Export the static site to `dist/` |
| `npm test` | Test the game rules, share links, scoring and tile helpers |
| `npm run typecheck` | Check types |

The app talks to the hosted backend. To use another one, set `EXPO_PUBLIC_API_URL`:

```bash
EXPO_PUBLIC_API_URL=http://localhost:8000 npm run web
```

## Layout

- `src/app`: the pages: `index` (single hand), `game` (full game), `rules` (the yaku and rules reference) and `share` (a shared game)
- `src/components/steps`: the steps of entering one hand
- `src/components/game`: the full-game tracker
- `src/components`: shared UI
- `src/hooks/use-hand-flow.ts`: scanning, editing and scoring a hand, used by both `index` and `game`
- `src/i18n`: English and Chinese text, and the yaku name table
- `src/data/yaku-guide.json`: the yaku reference. The backend tests score every example in it
- `src/lib/game.ts`: the rules of a full game. Scores are always replayed from the list of rounds
- `src/lib/game-code.ts`: packs a game into a share link. Old links must keep working, so read its header before changing it
- `src/lib`: tile helpers, scoring helpers and API calls

Share links made by the Android app point to the hosted site. To change that, set `EXPO_PUBLIC_WEB_URL`.

Files ending in `.web.ts` replace the file of the same name in the browser. Keep native-only modules such as `expo-file-system` and `expo-media-library` out of anything the web build imports, because they can crash it on load.

## Credits

Icons are from [Lucide](https://lucide.dev) (ISC). The typeface is [Barlow](https://github.com/jpt/barlow) (OFL).
