# SVTask React Native App

## Overview
A React Native CLI application functioning as a course portal. It demonstrates fetching courses from a backend (Supabase), robust state management using Zustand, offline-first functionality utilizing AsyncStorage, and a clean, structured component architecture.

## Features
- **Offline-First Capabilities**: Caches data to support usage without a network connection. Enrollments function optimally entirely offline and sync when reconnected.
- **State Management**: Uses Zustand to coordinate global app state, caching, and filtering.
- **Search & Filtering**: Search through titles, sort by ratings, and filter by "Premium" or "Enrolled".
- **Responsive Dark Mode UI**: A tailored aesthetic with intuitive navigations.
- **Supabase Backend**: Configured to connect seamlessly using a connection pooler to prevent IPv6/local connectivity issues.

## Setup Instructions

### Prerequisites
- Node.js
- React Native environment mapped out (iOS/Android)
- Watchman installed locally (recommended for Mac)

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment
Supabase URL and Anon Key are read from environment variables. These have already been configured using `babel-plugin-transform-inline-environment-variables` inside `babel.config.js`. You can use `export SUPABASE_URL=...` and `export SUPABASE_ANON_KEY=...` to set them or run the provided start scripts which export them prior to launching the packager.

### 3. Run the App
To start the React Native Metro Server:
```bash
npm start
```
To run on iOS Simulator:
```bash
npm run ios
```
To run on Android Emulator:
```bash
npm run android
```

### 4. Running the Tests
To run the Jest test suite:
```bash
npm test
```
To run the Linter:
```bash
npm run lint
```

## Architectural Decisions
- **Offline-First Strategy**: The app uses `AsyncStorage` as the single source of truth (`localStore`). The repository layer syncs the backend Supabase data with `localStore` and then the UI components read exclusively from the repository. This guarantees that UI updates are fast and functional regardless of connection status.
- **Data Encapsulation**: The field `is_enrolled` is specifically treated as UI/local state. It's stored independently in `AsyncStorage` (`@enrolled_course_ids`) rather than merging it directly into the cached object model, to keep cached data pure from Supabase.
- **Connection Pooler**: When connecting to the Supabase database, standard host resolution faced restrictions in some environments. Instead of the default hostname, the app connects directly to Supabase's transaction pooler `aws-1-ap-northeast-1.pooler.supabase.com`.
- **Navigation Structure**: `@react-navigation/native` has been implemented with `createNativeStackNavigator`, providing smooth transitions between `CourseList` and `CourseDetail` screens.
