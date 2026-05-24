import os
import httpx
import asyncio
from dotenv import load_dotenv

load_dotenv(override=True)

RAWG_API_KEY = os.getenv("RAWG_API_KEY", "")
OMDB_API_KEY = os.getenv("OMDB_API_KEY", "")
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")

def _generate_ai_titles_sync(query: str):
    from google import genai
    client = genai.Client(api_key=GEMINI_API_KEY)
    prompt = f"""
    The user is searching for '{query}'.
    Provide a JSON object containing lists of up to 5 specific games, 5 anime, and 5 movies that are strongly related to this concept, theme, or keyword.
    Only return raw JSON.
    Format: {{"games": ["title1"], "anime": ["title1"], "movies": ["title1"]}}
    """
    response = client.models.generate_content(
        model='gemini-2.5-flash',
        contents=prompt,
    )
    return response.text

async def get_ai_semantic_titles(query: str):
    if not GEMINI_API_KEY or GEMINI_API_KEY == "your_gemini_api_key_here":
        return {"games": [], "anime": [], "movies": []}
        
    try:
        text = await asyncio.to_thread(_generate_ai_titles_sync, query)
        import json
        text = text.strip()
        if text.startswith('```json'): text = text[7:-3]
        elif text.startswith('```'): text = text[3:-3]
            
        data = json.loads(text.strip())
        return {
            "games": data.get("games", [])[:5],
            "anime": data.get("anime", [])[:5],
            "movies": data.get("movies", [])[:5]
        }
    except Exception as e:
        print(f"Error fetching AI titles: {e}")
        return {"games": [], "anime": [], "movies": []}

async def hydrate_games(titles: list):
    if not titles: return []
    url = "https://www.freetogame.com/api/games"
    async with httpx.AsyncClient() as client:
        try:
            response = await client.get(url)
            response.raise_for_status()
            data = response.json()
            
            results = []
            for title in titles:
                title_lower = title.lower()
                for item in data:
                    item_title = item.get("title", "")
                    if title_lower in item_title.lower():
                        results.append({
                            "id": str(item.get("id")),
                            "title": item_title,
                            "type": "Game",
                            "image": item.get("thumbnail"),
                            "year": item.get("release_date", "")[:4] if item.get("release_date") else "N/A"
                        })
                        break
            return results
        except Exception as e:
            print(f"Error fetching hydrated games: {e}")
            return []

async def hydrate_anime(titles: list):
    if not titles: return []
    results = []
    for title in titles:
        res = await fetch_anime(title, limit=1)
        results.extend(res)
        await asyncio.sleep(0.35) # Prevent Jikan API rate limit
    return results

async def hydrate_movies(titles: list):
    if not titles: return []
    tasks = [fetch_movies(title, limit=1) for title in titles]
    results = await asyncio.gather(*tasks)
    return [movie for sublist in results for movie in sublist]


async def fetch_games(query: str, limit: int = 5, page: int = 1):
    url = "https://www.freetogame.com/api/games"
    async with httpx.AsyncClient() as client:
        try:
            response = await client.get(url)
            response.raise_for_status()
            data = response.json()
            
            offset = (page - 1) * limit
            filtered_results = []
            query_lower = query.lower() if query else ""
            
            for item in data:
                title = item.get("title", "")
                if query_lower in title.lower():
                    filtered_results.append({
                        "id": str(item.get("id")),
                        "title": title,
                        "type": "Game",
                        "image": item.get("thumbnail"),
                        "year": item.get("release_date", "")[:4] if item.get("release_date") else "N/A"
                    })
            return filtered_results[offset:offset+limit]
        except Exception as e:
            print(f"Error fetching games: {e}")
            return []

async def fetch_anime(query: str, limit: int = 5, page: int = 1):
    url = f"https://api.jikan.moe/v4/anime"
    params = {
        "q": query,
        "limit": limit,
        "page": page
    }
    async with httpx.AsyncClient() as client:
        try:
            response = await client.get(url, params=params)
            response.raise_for_status()
            data = response.json()
            results = []
            for item in data.get("data", []):
                results.append({
                    "id": str(item.get("mal_id")),
                    "title": item.get("title_english") or item.get("title"),
                    "type": "Anime",
                    "image": item.get("images", {}).get("jpg", {}).get("image_url"),
                    "year": str(item.get("year")) if item.get("year") else "N/A"
                })
            return results
        except Exception as e:
            print(f"Error fetching anime: {e}")
            return []

async def fetch_movies(query: str, limit: int = 5, page: int = 1):
    if not OMDB_API_KEY:
        return []
    target_offset = (page - 1) * limit
    omdb_page = (target_offset // 10) + 1
    start_idx = target_offset % 10

    url = f"http://www.omdbapi.com/"
    params = {
        "apikey": OMDB_API_KEY,
        "s": query,
        "type": "movie",
        "page": omdb_page
    }
    async with httpx.AsyncClient() as client:
        try:
            response = await client.get(url, params=params)
            response.raise_for_status()
            data = response.json()
            if data.get("Response") == "False":
                return []
            
            results = []
            for item in data.get("Search", [])[start_idx:start_idx+limit]:
                poster = item.get("Poster")
                results.append({
                    "id": item.get("imdbID"),
                    "title": item.get("Title"),
                    "type": "Movie",
                    "image": poster if poster != "N/A" else None,
                    "year": item.get("Year")
                })
            return results
        except Exception as e:
            print(f"Error fetching movies: {e}")
            return []

RAPIDAPI_KEY = os.getenv("RAPIDAPI_KEY")

async def get_movie_recommendations(query: str):
    # Fallback mock data if there's no API key
    mock_data = [
        {
            "id": "m1",
            "title": f"Recommended Movie for '{query}'",
            "type": "Movie",
            "image": "https://images.unsplash.com/photo-1440404653325-ab127d49abc1?auto=format&fit=crop&w=500&q=80",
            "rating": 8.5
        },
        {
            "id": "m2",
            "title": "AI Top Pick",
            "type": "Movie",
            "image": "https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&w=500&q=80",
            "rating": 9.0
        },
        {
            "id": "m3",
            "title": "Blockbuster Hit",
            "type": "Movie",
            "image": "https://images.unsplash.com/photo-1485846234645-a62644f84728?auto=format&fit=crop&w=500&q=80",
            "rating": 7.8
        },
        {
            "id": "m4",
            "title": "Sci-Fi Masterpiece",
            "type": "Movie",
            "image": "https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=500&q=80",
            "rating": 8.8
        },
        {
            "id": "m5",
            "title": "Hidden Gem",
            "type": "Movie",
            "image": "https://images.unsplash.com/photo-1515634928627-2a4e0dae3ddf?auto=format&fit=crop&w=500&q=80",
            "rating": 8.2
        }
    ]

    if not RAPIDAPI_KEY or RAPIDAPI_KEY == "your_api_key_here":
        return mock_data

    url = "https://ai-movie-recommender.p.rapidapi.com/api/search"
    
    headers = {
        "x-rapidapi-host": "ai-movie-recommender.p.rapidapi.com",
        "x-rapidapi-key": RAPIDAPI_KEY
    }

    params = {
        "q": query
    }

    async with httpx.AsyncClient() as client:
        try:
            response = await client.get(url, headers=headers, params=params)
            
            if response.status_code in [401, 403]:
                return mock_data
                
            if response.status_code != 200:
                return []

            data = response.json()

            results = []
            for movie in data.get("movies", [])[:5]:
                results.append({
                    "id": movie.get("id", movie.get("title")),
                    "title": movie.get("title"),
                    "type": "Movie",
                    "image": "https://image.tmdb.org/t/p/w500" + movie.get("poster_path", "") if movie.get("poster_path") else None,
                    "rating": movie.get("vote_average")
                })

            return results
        except Exception as e:
            print(f"Error fetching movie recommendations: {e}")
            return mock_data

async def fetch_trending_games(limit: int = 5):
    url = "https://www.freetogame.com/api/games"
    params = {"sort-by": "popularity"}
    async with httpx.AsyncClient() as client:
        try:
            response = await client.get(url, params=params)
            response.raise_for_status()
            data = response.json()
            results = []
            for item in data[:limit]:
                results.append({
                    "id": str(item.get("id")),
                    "title": item.get("title", ""),
                    "type": "Game",
                    "image": item.get("thumbnail"),
                    "year": item.get("release_date", "")[:4] if item.get("release_date") else "N/A"
                })
            return results
        except Exception as e:
            print(f"Error fetching trending games: {e}")
            return []

async def fetch_best_games(limit: int = 5):
    url = "https://www.freetogame.com/api/games"
    params = {"sort-by": "relevance"}
    async with httpx.AsyncClient() as client:
        try:
            response = await client.get(url, params=params)
            response.raise_for_status()
            data = response.json()
            results = []
            for item in data[:limit]:
                results.append({
                    "id": str(item.get("id")),
                    "title": item.get("title", ""),
                    "type": "Game",
                    "image": item.get("thumbnail"),
                    "year": item.get("release_date", "")[:4] if item.get("release_date") else "N/A"
                })
            return results
        except Exception as e:
            print(f"Error fetching best games: {e}")
            return []

async def fetch_trending_anime(limit: int = 5):
    url = "https://api.jikan.moe/v4/seasons/now"
    params = {"limit": limit}
    async with httpx.AsyncClient() as client:
        try:
            response = await client.get(url, params=params)
            response.raise_for_status()
            data = response.json()
            results = []
            for item in data.get("data", [])[:limit]:
                results.append({
                    "id": str(item.get("mal_id")),
                    "title": item.get("title_english") or item.get("title"),
                    "type": "Anime",
                    "image": item.get("images", {}).get("jpg", {}).get("image_url"),
                    "year": str(item.get("year")) if item.get("year") else "N/A"
                })
            return results
        except Exception as e:
            print(f"Error fetching trending anime: {e}")
            return []

async def fetch_best_anime(limit: int = 5):
    url = "https://api.jikan.moe/v4/top/anime"
    params = {"limit": limit}
    async with httpx.AsyncClient() as client:
        try:
            response = await client.get(url, params=params)
            response.raise_for_status()
            data = response.json()
            results = []
            for item in data.get("data", [])[:limit]:
                results.append({
                    "id": str(item.get("mal_id")),
                    "title": item.get("title_english") or item.get("title"),
                    "type": "Anime",
                    "image": item.get("images", {}).get("jpg", {}).get("image_url"),
                    "year": str(item.get("year")) if item.get("year") else "N/A"
                })
            return results
        except Exception as e:
            print(f"Error fetching best anime: {e}")
            return []

async def fetch_trending_movies(limit: int = 5):
    titles = ["Dune: Part Two", "Oppenheimer", "Barbie", "Spider-Man: Across the Spider-Verse", "Godzilla Minus One"]
    tasks = [fetch_movies(title, limit=1) for title in titles[:limit]]
    results = await asyncio.gather(*tasks)
    return [movie for sublist in results for movie in sublist]

async def fetch_best_movies(limit: int = 5):
    titles = ["The Godfather", "The Dark Knight", "The Shawshank Redemption", "12 Angry Men", "Schindler's List"]
    tasks = [fetch_movies(title, limit=1) for title in titles[:limit]]
    results = await asyncio.gather(*tasks)
    return [movie for sublist in results for movie in sublist]
