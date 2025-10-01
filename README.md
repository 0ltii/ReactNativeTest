React Native Users Demo (Expo + Expo Router + Redux)

A small React Native app showcasing components, state management, routing, forms, data fetching, search, sorting, and local update/delete using Redux.

Features
- List users fetched from https://jsonplaceholder.typicode.com/users
- Display user cards with name, email, and company
- Client-side search by name or email
- Tap a user to view details (address, phone, website)
- Add a new user locally with validation (name and email required); inserts at top
- Sorting by name/email
- Redux for state management with actions to add, update, and delete users
- Polished UI with react-native-paper, responsive grid and centered content

Tech Stack
- Expo (SDK 54)
- React Native
- Expo Router
- Redux Toolkit + React Redux
- react-native-paper (UI)

Getting Started
1) Install dependencies
   npm install

2) Run on Web (easiest)
   If port 8081 is busy, use 8082
   npx expo start --web --port 8082
   Then open the printed URL (e.g., http://localhost:8082)

3) Run on Android
   Option A: Using Expo Go on a physical device (no SDK required)
   npx expo start --lan --port 8084
   - Ensure your phone and PC are on the same network
   - Install the Expo Go app on your phone
   - Scan the QR code shown in the terminal

   Option B: Using Android Studio emulator
   - Install Android Studio + Android SDK (ensure platform-tools in PATH)
   - Set ANDROID_HOME to your SDK path, e.g. C:\\Users\\<you>\\AppData\\Local\\Android\\Sdk
   - Start an emulator
   - Run: npm run android

TypeScript/Web prerequisites
If Expo asks for TypeScript or react-native-web, install them
   npx expo install typescript @types/react react-native-web

Project Structure
- app/_layout.tsx: Root layout, providers (Redux, Paper), and router stack
- app/index.tsx: Users list screen (search, sort, add, edit/delete, responsive grid)
- app/users/[id].tsx: User details screen (address, phone, website, edit/delete)
- src/store/index.ts: Redux store configuration
- src/users/usersSlice.ts: Users slice, async fetch, and CRUD reducers
- src/users/hooks.ts: Typed Redux hooks

Notes
- Adding and editing users is local-only (not persisted to the API)
- If ports are busy, pass --port <freePort> to expo start
- For tunnels (share over internet), install @expo/ngrok globally or follow prompts

Scripts
- npm run android – Start Expo and open Android
- npm run web – Start Expo for web

License
MIT


