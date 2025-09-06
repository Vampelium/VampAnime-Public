const API_URL = 'https://graphql.anilist.co';


export async function fetchTrendingAnime(page = 1, perPage = 10) {
  const query = `
    query ($page: Int, $perPage: Int) {
      Page(page: $page, perPage: $perPage) {
        media(type: ANIME, sort: TRENDING_DESC) {
          id
          title { romaji english }
          coverImage { large }
          bannerImage
          episodes
          averageScore
          genres
          description(asHtml: false)
        }
      }
    }
  `;
  const variables = { page, perPage };
  const res = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, variables }),
  });
  const data = await res.json();
  return data.data.Page.media;
}


 
export async function fetchTopRatedAnime(page = 1, perPage = 10) {
  const query = `
    query ($page: Int, $perPage: Int) {
      Page(page: $page, perPage: $perPage) {
        media(type: ANIME, sort: SCORE_DESC) {
          id
          title { romaji english }
          coverImage { large }
          bannerImage
          episodes
          averageScore
          genres
          description(asHtml: false)
        }
      }
    }
  `;
  const variables = { page, perPage };
  const res = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, variables }),
  });
  const data = await res.json();
  return data.data.Page.media;
}



export async function fetchAnimeByGenre(genre, page = 1, perPage = 10) {
  const query = `
    query ($page: Int, $perPage: Int, $genre: String) {
      Page(page: $page, perPage: $perPage) {
        media(type: ANIME, genre_in: [$genre], sort: POPULARITY_DESC) {
          id
          title { romaji english }
          coverImage { large }
          bannerImage
          episodes
          averageScore
          genres
          description(asHtml: false)
        }
      }
    }
  `;
  const variables = { page, perPage, genre };
  const res = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, variables }),
  });
  const data = await res.json();
  return data.data.Page.media;
}


export async function fetchRecentAnime(page = 1, perPage = 10) {
  const query = `
    query ($page: Int, $perPage: Int) {
      Page(page: $page, perPage: $perPage) {
        media(type: ANIME, sort: START_DATE_DESC) {
          id
          title { romaji english }
          coverImage { large }
          bannerImage
          episodes
          averageScore
          genres
          description(asHtml: false)
        }
      }
    }
  `;
  const variables = { page, perPage };
  const res = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, variables }),
  });
  const data = await res.json();
  return data.data.Page.media;
}


export async function fetchAnimeById(id) {
  const query = `
    query ($id: Int) {
      Media(id: $id, type: ANIME) {
        id
        title { romaji english }
        coverImage { large }
        bannerImage
        episodes
        averageScore
        genres
        description(asHtml: false)
      }
    }
  `;
  const variables = { id };
  const res = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, variables }),
  });
  const data = await res.json();
  return data.data.Media;
}



export async function searchAnimeByName(search, page = 1, perPage = 10) {
  const query = `
    query ($page: Int, $perPage: Int, $search: String) {
      Page(page: $page, perPage: $perPage) {
        media(type: ANIME, search: $search, sort: SEARCH_MATCH) {
          id
          title { romaji english }
          coverImage { large }
          bannerImage
          episodes
          averageScore
          genres
          description(asHtml: false)
        }
      }
    }
  `;
  const variables = { page, perPage, search };
  const res = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, variables }),
  });
  const data = await res.json();
  return data.data.Page.media;
}

 
 
export async function searchAnimeByCriteria(search, sort, page = 1, perPage = 10) {
  const query = `
    query ($page: Int, $perPage: Int, $search: String, $sort: [MediaSort]) {
      Page(page: $page, perPage: $perPage) {
        media(type: ANIME, search: $search, sort: $sort) {
          id
          title { romaji english }
          coverImage { large }
          bannerImage
          episodes
          averageScore
          genres
          description(asHtml: false)
        }
      }
    }
  `;
  const variables = { page, perPage, search, sort };
  const res = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, variables }),
  });
  const data = await res.json();
  return data.data.Page.media;
}
