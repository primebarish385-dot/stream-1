# Streamov Player API

## 🛣️ Endpoints

### Main Routes

*   **Movies**
    ```text
    GET /movie/{tmdb_id}
    ```
    *Example:* `/movie/550`

*   **TV Series**
    ```text
    GET /tv/{tmdb_id}/{season}/{episode}
    ```
    *Example:* `/tv/1399/1/1`

*   **Anime (AniList)**
    ```text
    GET /ani/{anilist_id}/{episode}
    ```
    *Example:* `/ani/21/1`

### Debug Routes

*   **TMDB Data**
    ```text
    GET /debug/tmdb/{type}/{id}
    ```
    *Example:* `/debug/tmdb/movie/550`

*   **Scraper Data**
    ```text
    GET /debug/scraper/{type}/{id_or_slug}
    ```

*   **Mapper Data**
    ```text
    GET /debug/mapper/{type}/{id}
    ```
