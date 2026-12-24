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
| `npm test` | Test the scoring and tile helpers |
| `npm run typecheck` | Check types |

The app talks to the hosted backend. To use another one, set `EXPO_PUBLIC_API_URL`:

```bash
EXPO_PUBLIC_API_URL=http://localhost:8000 npm run web
```

## Layout

- `src/app`: the screen, which holds the state and moves between steps
- `src/components/steps`: one file per step (home, camera, edit, context, result)
- `src/components`: shared UI
- `src/i18n`: English and Chinese text, and the yaku name table
- `src/lib`: tile helpers, scoring helpers and API calls

Files ending in `.web.ts` replace the file of the same name in the browser. Keep native-only modules such as `expo-file-system` and `expo-media-library` out of anything the web build imports, because they can crash it on load.

## Credits

Icons are from [Lucide](https://lucide.dev) (ISC). The typeface is [Barlow](https://github.com/jpt/barlow) (OFL).
