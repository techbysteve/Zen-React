<p align="center">
  <a href="#">
    
  </a>
  <p align="center">
   <img width="150" height="150" src="https://raw.githubusercontent.com/Maverick-2000/Zen-React/master/public/logo512.png" alt="Logo">
  </p>
  <h1 align="center"><b>Zen Yoga and Pilates</b></h1>
  <p align="center">
  Learn and Practice Yoga & Pilates online
    <br />
    <a href="https://zen-react.vercel.app/"><strong>zen-react.vercel.app</strong></a>
    <br />
    <br />
    <a href="https://youtu.be/HMg_S0wZCpE"><strong>Check out the Demo</strong></a>
    <br />
    <br />
    <b>Download the <a href="https://github.com/Maverick-2000/Zen-React/releases">App</a> for Android</b>
   
    
    
  </p>
</p>
Zen is a Computer Assisted Yoga and Pilates training system. Users are provided with immediate feedback on their posture, performance, and areas in which they can improve. This reduces the necessity of hiring a personal yoga or pilates trainer.
<br/>
<br/>

# Motivation

Yoga, an ancient Indian art, is gaining popularity nowadays since it not only promotes physical wellness but also helps to detoxify the body, mind, and spirit. Similarly, pilates, the modern form of yoga, is well-known for its high-calorie-burning activities. Improper postures can cause major harm to the muscles and ligaments of the body if the practitioner does not perform a pose or exercise appropriately. As a result, we are motivated to develop a computer vision-based self-training system for supporting practitioners in exercising on their own.

# Features



- **[Dashboard](#features)** - View saved progress for Yoga and Pilates.
- **[Learn](#features)** - The Learn module can be used to learn new poses and exercises for yoga and pilates.
- **[Practice](#features)** - The practice module can be utilised to perfect the poses and exercises that have been previously learned.
- **[Tutorials](#features)** - A curated list of tutorials.


# Developer Guide

Use [Bun](https://bun.sh/) 1.4.2, the version recorded in `package.json`. From a clean checkout, run

```sh
bun install --frozen-lockfile
bun run dev
```

Open the URL Vite prints, usually [localhost:5173](http://localhost:5173). The landing page, About, Tutorials, and user guide work without an environment file, account, or camera. Tutorial videos stream from YouTube. The original user guide PDF is bundled with the app.

Run the following commands from the project root to check types, build, and serve the production output locally.

```sh
bun run typecheck
bun run build
bun run preview
```

Bun and Vite replace Yarn and Create React App. Use `bun add` to change dependencies and commit the resulting `bun.lock`. The development command replaces `yarn start`. The production command replaces `yarn build` and emits `dist/`. Vite transpiles TypeScript during builds, so run the type check separately.

Deploy `dist/` at the site root. Serve existing files first (including `/manifest.json`, icons, and hashed assets), then fall back to `/index.html` for application routes. This lets React Router handle direct URLs and refreshes. The included Vercel configuration handles that fallback and caches fingerprinted assets. Keep serving the retirement worker at `/service-worker.js` so existing installs can stop serving the old cached app. This build needs a connection.

## Optional legacy Firebase setup

The old account screens, Dashboard, Learn, and Practice still use the legacy sign-in flow. Without Firebase configuration these routes explain that sign-in is unavailable. With configuration, protected routes redirect guests to sign-in.

1. Copy `.env.example` to `.env.local`. Use the public web app settings from a development Firebase project with email/password authentication and Firestore enabled. The legacy app reads and writes the `users` collection.
2. Fill in the API key, auth domain, project ID and app ID. The storage bucket and messaging sender ID are optional. Replace old `REACT_APP_FIREBASE_*` names with the corresponding `VITE_FIREBASE_*` names.
3. Restart Vite after edits. For a deployed build, set the same public values in the build environment before running `bun run build`.

Treat every `VITE_*` setting as public. Keep service account keys, passwords and other secrets on the server. Local environment files are ignored by Git. Commit only empty placeholders in `.env.example`.

## Adding screens during the migration

Register routes in `src/App.tsx`. Write new screens in TypeScript with Tailwind and the local shadcn/ui controls in `src/components/ui/`. Keep them outside the legacy style and sign-in gates. Existing JavaScript is allowed temporarily with `allowJs` and `checkJs: false`. Files containing JSX use `.jsx` or `.tsx`. The legacy layout scopes Bootstrap to its own content, and Vite adapts the browser globals used by the old camera packages.

# Inspiration

This project was inspired by the projects listed below :

- [yogAI](https://github.com/cris-maillo/yogAI) by [@cris-maillo](https://github.com/cris-maillo)
- [MediaPipePoseEstimation](https://github.com/nicknochnack/MediaPipePoseEstimation) by [@nicknochnack](https://github.com/nicknochnack)
- [YogaIntelliJ](https://github.com/harshbhatt7585/YogaIntelliJ) by [@harshbhatt7585](https://github.com/harshbhatt7585)



