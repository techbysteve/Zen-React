<p align="center">
  <a href="#">

  </a>
  <p align="center">
   <img width="150" height="150" src="https://raw.githubusercontent.com/techbysteve/Zen-React/master/public/logo512.png" alt="Logo">
  </p>
  <h1 align="center"><b>Zen Yoga and Pilates</b></h1>
  <p align="center">
  Learn and Practice Yoga & Pilates online
    <br />
    <a href="https://zen.solocoder.org/"><strong>zen.solocoder.org</strong></a>
    <br />
    <br />
    <a href="https://youtu.be/HMg_S0wZCpE"><strong>Check out the Demo</strong></a>
    <br />
    <br />
    <b>Download the <a href="https://github.com/techbysteve/Zen-React/releases">App</a> for Android</b>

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

Install [Bun](https://bun.sh/) 1.4.2, the version recorded in `package.json`. Have Node.js 22 or newer available for the Convex CLI. From the root of a clean checkout, run

```sh
bun install --frozen-lockfile
bun run dev
```

Open the URL Vite prints, usually [localhost:5173](http://localhost:5173). The landing page, About, Tutorials, user guide, and movement catalog in Learn and Practice work without an environment file, account, or camera. Select a movement to see its instructions and reference image. Select “Open camera” in Learn or “Start session” in Practice to begin live feedback. Practice requires an internet connection to start. Tutorial videos stream from YouTube. The original user guide PDF is bundled with the app.

Run the following commands from the project root to check formatting, lint, check types, build, and serve the production output locally.

```sh
bun run format:check
bun run lint
bun run typecheck
bun run build
bun run preview
```

[Biome](https://biomejs.dev/) formats and lints the app, Convex functions and project configuration. Run `bun run format` to apply formatting or `bun run lint:fix` to apply safe lint fixes. Generated Convex files and agent skills are excluded.

Vite writes the production build to `dist/`. Run the type check separately because Vite only transpiles TypeScript. Use `bun add` to change dependencies and commit the resulting `bun.lock`.

### Camera and models

Use a browser with camera access and WebAssembly on HTTPS or localhost. Allow video access when prompted and keep your whole body in view. Zen processes frames on the device without recording or uploading them. Live feedback needs a network connection to load the selected detector and its model.

- Yoga loads MoveNet SinglePose Thunder from TensorFlow Hub (`tfhub.dev`, including its download redirects). The 17 ordered landmarks supply 34 coordinates to the Beginner, Intermediate or Advanced classifier. Allow the model JSON and weights from [Zen-Movenet](https://github.com/techbysteve/Zen-Movenet) on `raw.githubusercontent.com`.
- Pilates loads MediaPipe Pose Landmarker Full from `storage.googleapis.com`. Vite serves the matching WebAssembly runtime from the installed `@mediapipe/tasks-vision` package.

If feedback fails to start, check site permissions, close other apps using the camera and retry with the model hosts reachable.

### Installation and updates

Deploy `dist/` at the site root over HTTPS. Serve existing files first, including `/manifest.json`, the icons, `/.well-known/assetlinks.json` and `/service-worker.js`. Fall back to `/index.html` for application routes so React Router handles direct links and refreshes. The Vercel configuration revalidates the worker and caches fingerprinted assets.

The production build registers a Workbox worker at `/service-worker.js`. Updates download in the background. Once all Zen tabs and app windows close, the new worker takes over and removes obsolete precache entries. This keeps open sessions on the same build. Use `bun run preview` on localhost to check installation and updates. The development server does not register a worker.

Only the static shell, icons, manifest and selected build assets are precached. Account data, authentication responses, camera footage and detection models stay out of that cache. Practice requires internet access. Losing connectivity pauses tracking and releases the camera. Reconnect and select “Resume session” to continue with your completed counts, or finish the session. Zen does not queue offline saves.

## Local accounts with Convex Auth

Guests can use Tutorials, Learn, and Practice without an environment file. Without `VITE_CONVEX_URL`, the account routes explain that sign-in is unavailable. The Dashboard requires a signed-in account. Its Learn view shows individual lessons and guided sequences, newest first. When signed in, select “Mark as complete” after at least one round or repetition to save an individual lesson. Guided sequences save automatically after the final movement. If a save fails, retry from the results screen before leaving. Learn completions never change Practice totals.

Practice keeps one session in memory across movement, difficulty, and page changes within Zen. Select “Finish session” to release the camera and see the combined summary. When you start and finish Practice while signed in, Zen saves the summary to your account. The Dashboard shows your newest sessions first and totals across all saved sessions. If you finish offline, reconnect and select “Retry save” before reloading. Reloading clears unsaved signed-in sessions. Zen starts with an empty Convex database and never imports or updates Firebase accounts or data.

After a guest finishes an individual lesson, guided sequence, or Practice session, Zen shows the result and offers “Sign in to save” or “Discard result”. Keep the original tab open through sign-in. If an email link opens a new tab, return to the original tab after verifying. Check the account shown there and choose whether to save. Saving opens the matching Dashboard history. If sign-in is canceled, use “Back to result” or try again. A failed save can be retried or discarded.

Zen keeps just the current guest result in the tab’s session storage, without camera footage. Saving, discarding, or starting another activity clears it. If a save was interrupted, retry with the same account. If session storage or sign-in is unavailable, guests can still see and discard their results.

### Configure a development deployment

1. Run `bunx convex init` from the project root. Choose a new development project or an empty local deployment. The CLI writes the deployment selection (`CONVEX_DEPLOYMENT`) and public `VITE_CONVEX_URL` to the ignored `.env.local`. Keep the same deployment selected for the steps below.
2. Configure [Google OAuth](https://docs.convex.dev/auth/convex-auth/methods/oauth) in Google Cloud. Set up the consent screen and any test users, then create a **Web application** client. Register the exact redirect URI `<CONVEX_SITE_URL>/oauth/google/callback`. Get the HTTP actions origin with `bunx convex env get CONVEX_SITE_URL`. For example, a cloud development deployment uses `https://your-deployment.convex.site/oauth/google/callback`. A local backend typically uses `http://127.0.0.1:3211/oauth/google/callback`. The frontend origin is a separate setting.
3. For [email registration and password recovery](https://docs.convex.dev/auth/convex-auth/methods/email-password), create a Resend API key with sending access. Use a sender on a verified domain. For development, `onboarding@resend.dev` can send only to the address of your Resend account.
4. Set the following variables **on the Convex deployment** before the first push. Enter each credential at the CLI prompt. Replace the sample sender and use the exact Vite origin, including port, without a trailing slash.

```sh
bunx convex env set AUTH_GOOGLE_CLIENT_ID
bunx convex env set AUTH_GOOGLE_CLIENT_SECRET
bunx convex env set RESEND_API_KEY
bunx convex env set SENDER_EMAIL zen@example.com
bunx convex env set SITE_URL http://localhost:5173
```

5. Run `bunx convex dev` and leave it running. Start `bun run dev` in another terminal. If Vite uses another port, update `SITE_URL`. Commit updated files in `convex/_generated/` when changing the API.

Google returns through the Convex callback to the originating Zen page. Email links open `/validate-email` or `/reset-password` on `SITE_URL`. Open the latest link in the browser that started the request. Reset links expire in ten minutes. If delivery fails, check Resend's delivery log and the sender domain, then request a fresh link.

### Deploy with accounts enabled

Pushes to `master` deploy [Zen](https://zen.solocoder.org/) through the Vercel GitHub integration. The production build type-checks the app, builds the frontend with the production Convex URL, and deploys the Convex functions and schema before Vercel publishes the site. Keep `CONVEX_DEPLOY_KEY` in Vercel's Production environment only. Automatic builds are disabled for other branches in `vercel.json`.

#### Manual deployment

From a checkout linked to the intended Convex cloud project, get the production HTTP origin with `bunx convex env get CONVEX_SITE_URL --prod`. Register its Google callback and repeat the five `convex env set` commands above with `--prod`, using the deployed HTTPS frontend origin for `SITE_URL`. Confirm the target project before deploying.

```sh
bun run typecheck
bunx convex deploy --cmd "bun run build" --cmd-url-env-var-name VITE_CONVEX_URL
```

This builds the frontend with the target deployment's public client URL and pushes the Convex functions and schema. Publish `dist/` with the routing and caching settings above. For CI, store a deployment-specific `CONVEX_DEPLOY_KEY` in the build host's secrets. All `VITE_*` values are public. Never put credentials in Vite variables or commit local environment files. [Convex Auth](https://docs.convex.dev/auth/convex-auth/getting-started) signs sessions with deployment-managed keys.

## Finding and adding code

Start in `src/features/<feature>/`. Keep each screen with its feature's UI, state, logic and assets. For example, `src/features/practice/` contains the Practice route and the session hook.

- `src/app/` owns the routes, navigation paths and application shell. Register screens in `App.tsx` and guard private routes with the current Convex account.
- `src/features/movements/` owns the catalog, difficulty levels, instructions, images and selection UI. Keep `catalog.ts` and `levels.ts` independent of browser APIs because Convex imports them too.
- `src/features/camera/` shares live feedback between Learn and Practice. Each discipline keeps its tracker, detector and counting logic together under `yoga/` or `pilates/`.
- `src/features/progress/` owns result types, guest results, saves and summaries used across Learn, Practice and Dashboard.
- `src/shared/` holds reusable UI, utilities and common assets. Use Tailwind and the local shadcn/ui controls in `src/shared/ui/`.
- `convex/` contains the backend functions, schema and authentication configuration.

# Inspiration

This project was inspired by the projects listed below :

- [yogAI](https://github.com/cris-maillo/yogAI) by [@cris-maillo](https://github.com/cris-maillo)
- [MediaPipePoseEstimation](https://github.com/nicknochnack/MediaPipePoseEstimation) by [@nicknochnack](https://github.com/nicknochnack)
- [YogaIntelliJ](https://github.com/harshbhatt7585/YogaIntelliJ) by [@harshbhatt7585](https://github.com/harshbhatt7585)
