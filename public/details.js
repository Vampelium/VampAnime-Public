document.addEventListener('DOMContentLoaded', () => {
    const urlParams = new URLSearchParams(window.location.search);
    const animeId = urlParams.get('id');

    if (animeId) {
        // Fetch anime details from an API (using a placeholder here)
        // In a real application, you would use the anilist.js functions
        const anime = {
            title: "My Hero Academia",
            description: "A superhero-loving boy without any powers is determined to enroll in a prestigious hero academy and learn what it really means to be a hero.",
            cover: "https://s4.anilist.co/file/anilistcdn/media/anime/cover/large/nx21459-oZMZ14mQ44d3.jpg",
            episodes: [
                { title: "Episode 1", url: `/watch?id=${animeId}&episode=1` },
                { title: "Episode 2", url: `/watch?id=${animeId}&episode=2` },
                { title: "Episode 3", url: `/watch?id=${animeId}&episode=3` }
            ]
        };

        document.getElementById('anime-title').textContent = anime.title;
        document.getElementById('anime-description').textContent = anime.description;
        document.querySelector('#anime-details img').src = anime.cover;

        const episodeList = document.getElementById('episode-list');
        anime.episodes.forEach(episode => {
            const li = document.createElement('li');
            const a = document.createElement('a');
            a.textContent = episode.title;
            a.href = episode.url;
            li.appendChild(a);
            episodeList.appendChild(li);
        });
    }
});