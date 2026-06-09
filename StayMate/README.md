# StayMate

StayMate is a full-stack student accommodation and roommate finder built with Expo React Native, Express, Firebase Auth, Firestore, and Firebase Storage. It focuses on district-based discovery, so a student searching in Maseru sees Maseru accommodation and roommate profiles first.

## Project Structure

- frontend/ Expo React Native app
- backend/ Express API with JWT auth, bcrypt hashing, protected routes, and Firestore access
- firebase/ Firestore rules, Storage rules, and suggested composite indexes

## Features

- Login, register, forgot password
- Student and landlord roles
- Persistent sessions using AsyncStorage and Firebase Auth
- GPS permission and district detection using Expo Location
- Manual district filtering
- Real-time Firestore listeners for accommodations, roommates, and favorites
- Accommodation CRUD for landlords
- Roommate profile creation and match scoring
- Search and filters by district, area, budget, and type
- React Native Maps markers with room details
- Favorites for rooms and roommate profiles
- Firebase Storage image uploads for rooms and profiles

## Firebase Setup

1. Create a Firebase project.
2. Enable Authentication with Email/Password.
3. Create a Firestore database.
4. Enable Firebase Storage.
5. Copy your web app config into frontend/app.json under expo.extra.
6. Download a service account JSON and save it as backend/serviceAccountKey.json, or paste it into FIREBASE_SERVICE_ACCOUNT_JSON in backend/.env.
7. Deploy rules from firebase/firestore.rules and firebase/storage.rules.
8. Create the indexes in firebase/firestore.indexes.json if Firestore asks for them.

## Backend Setup

```bash
cd backend
copy .env.example .env
npm install
npm run dev
```

Important .env values:

```env
PORT=5000
JWT_SECRET=use-a-long-random-secret
JWT_EXPIRES_IN=7d
FIREBASE_STORAGE_BUCKET=your-project-id.appspot.com
```

API routes:

- POST /auth/register
- POST /auth/login
- GET /auth/me
- GET /rooms
- GET /rooms/:id
- POST /rooms
- PUT /rooms/:id
- DELETE /rooms/:id
- GET /roommates
- POST /roommates
- GET /favorites
- POST /favorites/toggle

## Frontend Setup

```bash
cd frontend
npm install
npm start
```

If testing on a physical phone, replace expo.extra.apiUrl in frontend/app.json with your computer LAN address, for example http://192.168.1.20:5000.

## Firestore Collections

users

```json
{ "name": "Lineo", "email": "lineo@example.com", "role": "student", "district": "Maseru", "area": "Roma", "photoURL": "" }
```

accommodations

```json
{ "title": "2 Bedroom Apartment", "price": 2500, "district": "Maseru", "area": "Roma", "latitude": -29.441, "longitude": 27.706, "description": "Close to campus", "images": [], "ownerId": "uid", "createdAt": "timestamp" }
```

roommates

```json
{ "budget": 1500, "genderPreference": "Any", "studyHabits": "Quiet evenings", "smokingPreference": "No smoking", "preferredDistrict": "Maseru", "preferredArea": "Roma", "bio": "Short student bio", "userId": "uid" }
```

favorites

```json
{ "userId": "uid", "targetId": "room-or-roommate-id", "type": "accommodation" }
```

## Notes

The mobile app reads Firestore directly for real-time updates and uses the Express API for JWT-backed auth and REST services. That keeps the UI responsive while still satisfying protected backend API requirements.
