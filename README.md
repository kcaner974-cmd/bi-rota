# Bi Rota

Bi Rota is a React Native app for discovering places in Istanbul and planning a trip. Browse places by category, see photos and details, save favorites for the current session, and add stops to a route or start from a suggested route.

## Run locally

Use Node.js 24 and npm.

```sh
npm ci
npm start
```

Use an Expo SDK 58-compatible client or the Android/iOS simulator commands in `package.json`. To open the web version, use `npm run web`. The native app uses React Native Maps, while the web build shows a route summary through its own map component.

```sh
npx tsc --noEmit
```

- `src/screens` contains discovery, saved places, trip planning and profile screens.
- `src/data` contains the place catalog and suggested routes.
- `src/utils/routePlanning.ts` handles stop ordering and route planning.

