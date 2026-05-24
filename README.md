# 🎬🎮⛩️ PlayMatch

PlayMatch is a premium, full-stack search and discovery application that connects users with their next favorite **Games**, **Anime**, and **Movies** in one unified experience. Leveraging state-of-the-art AI-powered semantic search via the Gemini API, PlayMatch goes beyond simple keyword matching to find content based on themes, concepts, and mood.

---

## 🌟 Key Features

*   **Unified Search Engine**: Instantly query Games, Anime, and Movies from a single search box on the Home dashboard.
*   **GenAI Semantic Search**: Integrates Google Gemini (`gemini-2.5-flash`) via the `google-genai` SDK to understand the user's conceptual search intent (e.g., searching for *"cyberpunk rebellion"* suggests related items across all categories even if the titles don't contain those exact words).
*   **Dedicated Category Exploration**: Individual pages for Games, Anime, and Movies featuring:
    *   🔥 **Trending Now** curated sections.
    *   🏆 **Best of All Time** rankings.
    *   🔄 **Infinite Pagination** using "Load More" controls.
*   **Simulated Authentication & History**: User sign-in/up system that stores search query history locally (`localStorage`).
*   **Interactive Cards**: Visual media representations featuring:
    *   Responsive hover scales and purple/indigo shadow glow effects.
    *   Platform-specific deep-linking (Steam for Games, Crunchyroll for Anime, Netflix for Movies).

---

## 🛠️ Tech Stack & Services

### Frontend
*   **Core**: [React 19](https://react.dev/) & [Vite](https://vite.dev/)
*   **Routing**: [React Router DOM v7](https://reactrouter.com/)
*   **Styling**: [Tailwind CSS v4](https://tailwindcss.com/) with custom background overlays and glassmorphism.
*   **Icons**: [Lucide React](https://lucide.dev/)
*   **HTTP Client**: [Axios](https://axios-http.com/)

### Backend
*   **Core Framework**: [FastAPI](https://fastapi.tiangolo.com/) (Python)
*   **ASGI Server**: [Uvicorn](https://www.uvicorn.org/)
*   **Asynchronous Client**: [HTTPX](https://www.python-httpx.org/)
*   **AI SDK**: [Google GenAI SDK](https://github.com/google/generative-ai-python)

### API Integrations
1.  **Games**: [FreeToGame API](https://www.freetogame.com/api-doc) (No key required)
2.  **Anime**: [Jikan API](https://jikan.moe/) (MyAnimeList unofficial API, no key required)
3.  **Movies**: [OMDb API](http://www.omdbapi.com/) (Requires OMDB API Key)
4.  **Semantic Search**: [Google Gemini API](https://ai.google.dev/) (`gemini-2.5-flash` model, requires Gemini API Key)
5.  **Recommendations**: [RapidAPI AI Movie Recommender](https://rapidapi.com/) (Optional, falls back to mock recommendations if not set)

---

## 📂 Project Structure

```text
AG/
├── backend/
│   ├── .env               # API keys and server configuration
│   ├── main.py            # FastAPI main entry point & CORS configuration
│   ├── api.py             # Router defining search, category, and trending routes
│   ├── services.py        # External API integration, GenAI prompting, and data hydration
│   └── requirements.txt   # Python dependencies
│
└── frontend/
    ├── package.json       # Node dependency and scripts manifest
    ├── index.html         # SPA Root HTML template
    ├── tailwind.config.js # Tailwind CSS configuration
    └── src/
        ├── main.jsx       # App initialization
        ├── App.jsx        # App component with Routing and layouts
        ├── App.css        # Layout transitions and custom scrollbars
        ├── index.css      # Core Tailwind CSS imports and utility layer styles
        ├── context/
        │   └── AuthContext.jsx   # Context provider for simulated login/search history
        ├── components/
        │   ├── Navbar.jsx        # Navigation, auth details, and recent search dropdown
        │   ├── SearchBar.jsx     # Modern glassmorphic search input
        │   ├── Card.jsx          # Media display card with custom deep-link redirections
        │   ├── ResultsGrid.jsx   # Grid wrapper supporting loading & empty states
        │   └── LoginModal.jsx    # Simulated Auth Modal
        └── pages/
            ├── Home.jsx          # Dashboard with unified results & categories quick access
            └── CategoryPage.jsx  # Category-specific lists (Trending, Best of, Infinite Load)
```

---

## 🔧 Installation & Running Guide

Ensure you have **Python 3.9+** and **Node.js (v18+)** installed.

### 1. Set Up the Backend

1.  Navigate into the `backend` directory:
    ```bash
    cd backend
    ```
2.  Create a virtual environment:
    ```powershell
    python -m venv venv
    ```
3.  Activate the virtual environment:
    *   **Windows (PowerShell)**:
        ```powershell
        .\venv\Scripts\activate
        ```
    *   **Mac/Linux**:
        ```bash
        source venv/bin/activate
        ```
4.  Install dependencies:
    ```bash
    pip install -r requirements.txt
    ```
5.  Create a `.env` file inside the `backend` folder:
    ```env
    GEMINI_API_KEY=your_gemini_api_key_here
    OMDB_API_KEY=your_omdb_api_key_here
    RAPIDAPI_KEY=your_rapidapi_key_here  # Optional
    ```
6.  Start the backend server:
    ```bash
    uvicorn main:app --reload --port 8000
    ```
    The API will now be running on `http://localhost:8000`. You can inspect the interactive Swagger API documentation at `http://localhost:8000/docs`.

### 2. Set Up the Frontend

1.  Navigate into the `frontend` directory:
    ```bash
    cd ../frontend
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Start the development server:
    ```bash
    npm run dev
    ```
    The client will start running, usually at `http://localhost:5173`. Open this URL in your web browser.

---

## 🧠 AI Semantic Search Flow Architecture

```mermaid
sequenceDiagram
    participant User as User (Client)
    participant API as FastAPI Backend
    participant Gemini as Google Gemini
    participant Service as External Media APIs (FreeToGame/Jikan/OMDb)

    User->>API: GET /search?query="cyberpunk rebellion"
    par Call Gemini for Related Titles
        API->>Gemini: Prompt: Suggest 5 games, anime, movies related to "cyberpunk rebellion"
        Gemini-->>API: Return JSON list of related titles
    and Call Direct Search (Traditional Match)
        API->>Service: Query raw keywords on standard endpoints
        Service-->>API: Return traditional search results
    end
    API->>Service: Hydrate / query details for Gemini's recommended titles
    Service-->>API: Return media metadata (images, release dates)
    API->>API: Merge semantic AI recommendations with traditional keyword matches
    API-->>User: Return unified results and recommendations
```

---

## 📝 API Endpoints Summary

### Search Endpoints
*   `GET /search?query={keyword}&page={num}`: Returns merged search results across all three categories, alongside AI suggestions.
*   `GET /search/games?query={keyword}&page={num}`: Returns keyword-searched games merged with AI semantic titles.
*   `GET /search/anime?query={keyword}&page={num}`: Returns keyword-searched anime merged with AI semantic titles.
*   `GET /search/movies?query={keyword}&page={num}`: Returns keyword-searched movies merged with AI semantic titles.

### Curated Categories
*   `GET /trending/{category}`: Returns trending items (where category is `games`, `anime`, or `movies`).
*   `GET /best/{category}`: Returns best/top-rated items.
