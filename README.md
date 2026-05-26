# 🎵 MoodTune — Mood-Based Music Generator

A full-stack MERN application that generates personalized playlists based on how you feel. Type your mood → OpenAI extracts emotional attributes → YouTube builds a playlist → Canvas animates a living ambient background.

---

## ✨ Features

- **Mood Analysis** — OpenAI GPT-4o-mini extracts mood, energy level, valence, genres, and color palette from free-text input
- **Live Playlist** — YouTube Data API v3 fetches real, curated playlists matching the detected mood
- **Ambient Canvas** — Animated WebGL-style canvas background that pulses and shifts colors based on detected mood and playback state
- **In-App Player** — Controls playback with play/pause/skip, auto-advances through tracks
- **History** — MongoDB saves sessions for recall (optional, app works without DB)
- **Responsive** — Works on mobile and desktop

---

## 🛠 Tech Stack

| Layer | Tech |
|---|---|
| Frontend | React 18, Context API, CSS3 Animations |
| Backend | Node.js, Express.js |
| Database | MongoDB + Mongoose |
| AI | OpenAI GPT-4o-mini |
| Music | YouTube Data API v3 |
| Player | react-youtube |
| Canvas | HTML5 Canvas API |

---

## 🚀 Quick Start

### 1. Clone / Open in VS Code
Open the `mood-music-app` folder in VS Code.

### 2. Get API Keys

#### OpenAI API Key
1. Go to https://platform.openai.com/api-keys
2. Create a new secret key
3. Paste it in `server/.env` as `OPENAI_API_KEY`

#### YouTube Data API v3 Key
1. Go to https://console.cloud.google.com
2. Create a new project (or use existing)
3. Enable **YouTube Data API v3** from the API Library
4. Go to Credentials → Create Credentials → API Key
5. Paste it in `server/.env` as `YOUTUBE_API_KEY`

#### MongoDB (Optional)
- **Local**: Install MongoDB Community Edition and start `mongod`
- **Cloud**: Create a free cluster at https://mongodb.com/atlas and copy the connection URI
- If MongoDB is unavailable, the app still works — history is just disabled

### 3. Configure Environment

Edit `server/.env`:
```
OPENAI_API_KEY=sk-...your-key...
YOUTUBE_API_KEY=AIza...your-key...
MONGODB_URI=mongodb://localhost:27017/mood-music-app
```

### 4. Install Dependencies

```bash
# From the root mood-music-app folder:
npm run install-all
```

This installs root, server, and client dependencies.

### 5. Run the App

```bash
# From the root mood-music-app folder:
npm run dev
```

This starts:
- **Backend** at `http://localhost:5000`
- **Frontend** at `http://localhost:3000`

Open `http://localhost:3000` in your browser.

---

## 📁 Project Structure

```
mood-music-app/
├── package.json              # Root scripts (concurrently)
├── server/
│   ├── index.js              # Express app entry point
│   ├── package.json
│   ├── .env                  # API keys (never commit this)
│   ├── routes/
│   │   ├── mood.js           # POST /api/mood/analyze
│   │   ├── playlist.js       # POST /api/playlist/fetch
│   │   └── history.js        # GET/POST/DELETE /api/history
│   ├── controllers/
│   │   ├── moodController.js     # OpenAI mood extraction
│   │   ├── playlistController.js # YouTube API integration
│   │   └── historyController.js  # MongoDB CRUD
│   └── models/
│       └── Mood.js           # Mongoose schema
└── client/
    ├── package.json
    ├── .env                  # REACT_APP_API_URL
    ├── public/
    │   └── index.html
    └── src/
        ├── App.js            # Root component + routing
        ├── index.js          # React entry
        ├── index.css         # Global styles + CSS variables
        ├── context/
        │   └── MoodContext.js    # Global state (useReducer)
        ├── components/
        │   ├── AmbientCanvas.js  # Canvas animation engine
        │   ├── MoodInput.js      # Mood text input form
        │   ├── LoadingScreen.js  # Analysis loading UI
        │   ├── MoodCard.js       # Detected mood display
        │   ├── Playlist.js       # Track list
        │   └── PlayerBar.js      # YouTube player controls
        └── pages/
            └── Dashboard.js      # Post-analysis layout
```

---

## 🔌 API Endpoints

| Method | Route | Description |
|---|---|---|
| POST | `/api/mood/analyze` | Analyze text → mood data via OpenAI |
| POST | `/api/playlist/fetch` | Fetch YouTube playlist for mood |
| POST | `/api/history/save` | Save session to MongoDB |
| GET | `/api/history?sessionId=` | Get user's history |
| DELETE | `/api/history/:id` | Delete a session |
| GET | `/api/health` | Server health check |

---

## 🎨 Mood Color System

Each mood maps to a distinct color palette used for both the UI and the canvas animations:

| Mood | Palette |
|---|---|
| Happy | Yellows & oranges |
| Sad | Deep blues & indigos |
| Energetic | Reds, oranges & pinks |
| Calm | Greens & teals |
| Romantic | Pinks & roses |
| Focused | Cyans & blues |
| Euphoric | Purples & magentas |

---

## 🐛 Troubleshooting

**"Invalid OpenAI API key"** — Double-check your key in `server/.env` and restart the server.

**"YouTube API quota exceeded"** — YouTube free tier allows 10,000 units/day. Each search costs ~100 units.

**MongoDB connection error** — The app will still run; just the history feature is disabled.

**React proxy error** — Make sure the server is running on port 5000 before starting the client.

---

## 📄 License

MIT
