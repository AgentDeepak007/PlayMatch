from fastapi import APIRouter
from typing import List
import asyncio

from services import (
    fetch_games, fetch_anime, fetch_movies, get_movie_recommendations,
    fetch_trending_games, fetch_best_games,
    fetch_trending_anime, fetch_best_anime,
    fetch_trending_movies, fetch_best_movies,
    get_ai_semantic_titles, hydrate_games, hydrate_anime, hydrate_movies
)

router = APIRouter()

@router.get("/search")
async def search_all(query: str, page: int = 1):
    ai_titles = await get_ai_semantic_titles(query) if page == 1 else {"games": [], "anime": [], "movies": []}
    
    games_task = fetch_games(query, limit=5, page=page)
    anime_task = fetch_anime(query, limit=5, page=page)
    movies_task = fetch_movies(query, limit=5, page=page)
    
    ai_games_task = hydrate_games(ai_titles.get("games", []))
    ai_anime_task = hydrate_anime(ai_titles.get("anime", []))
    ai_movies_task = hydrate_movies(ai_titles.get("movies", []))
    recommendations_task = get_movie_recommendations(query)
    
    results = await asyncio.gather(
        games_task, anime_task, movies_task,
        ai_games_task, ai_anime_task, ai_movies_task,
        recommendations_task
    )
    
    games, anime, movies = results[0], results[1], results[2]
    ai_games, ai_anime, ai_movies = results[3], results[4], results[5]
    movie_recommendations = results[6]
    
    def merge_results(standard, ai):
        seen = {item.get("id") for item in ai if item.get("id")}
        merged = list(ai)
        for item in standard:
            if item.get("id") not in seen:
                merged.append(item)
                seen.add(item.get("id"))
        return merged
        
    return {
        "search_results": {
            "games": merge_results(games, ai_games),
            "anime": merge_results(anime, ai_anime),
            "movies": merge_results(movies, ai_movies)
        },
        "recommendations": movie_recommendations
    }

@router.get("/search/games")
async def search_games(query: str, page: int = 1, limit: int = 10):
    games = await fetch_games(query, limit=limit, page=page)
    if page == 1:
        ai_titles = await get_ai_semantic_titles(query)
        ai_games = await hydrate_games(ai_titles.get("games", []))
        seen = {item.get("id") for item in ai_games if item.get("id")}
        merged = list(ai_games)
        for item in games:
            if item.get("id") not in seen:
                merged.append(item)
                seen.add(item.get("id"))
        return merged
    return games

@router.get("/search/anime")
async def search_anime(query: str, page: int = 1, limit: int = 10):
    anime = await fetch_anime(query, limit=limit, page=page)
    if page == 1:
        ai_titles = await get_ai_semantic_titles(query)
        ai_anime = await hydrate_anime(ai_titles.get("anime", []))
        seen = {item.get("id") for item in ai_anime if item.get("id")}
        merged = list(ai_anime)
        for item in anime:
            if item.get("id") not in seen:
                merged.append(item)
                seen.add(item.get("id"))
        return merged
    return anime

@router.get("/search/movies")
async def search_movies(query: str, page: int = 1, limit: int = 10):
    movies = await fetch_movies(query, limit=limit, page=page)
    if page == 1:
        ai_titles = await get_ai_semantic_titles(query)
        ai_movies = await hydrate_movies(ai_titles.get("movies", []))
        seen = {item.get("id") for item in ai_movies if item.get("id")}
        merged = list(ai_movies)
        for item in movies:
            if item.get("id") not in seen:
                merged.append(item)
                seen.add(item.get("id"))
        return merged
    return movies

@router.get("/trending/games")
async def trending_games():
    return await fetch_trending_games(limit=5)

@router.get("/best/games")
async def best_games():
    return await fetch_best_games(limit=5)

@router.get("/trending/anime")
async def trending_anime():
    return await fetch_trending_anime(limit=5)

@router.get("/best/anime")
async def best_anime():
    return await fetch_best_anime(limit=5)

@router.get("/trending/movies")
async def trending_movies():
    return await fetch_trending_movies(limit=5)

@router.get("/best/movies")
async def best_movies():
    return await fetch_best_movies(limit=5)
