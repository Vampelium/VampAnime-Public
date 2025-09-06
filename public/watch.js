document.addEventListener('DOMContentLoaded', () => {
    const urlParams = new URLSearchParams(window.location.search);
    const animeId = urlParams.get('id'); // e.g., 12345 // ID of the anime
    const episodeNumber = urlParams.get('episode');

    const videoPlayer = document.getElementById('video-player');
    const videoTitle = document.getElementById('video-title');
    const videoDescription = document.getElementById('video-description');
    const commentsList = document.getElementById('comments-list');
    const commentForm = document.getElementById('comment-form');
    const commentTextArea = document.getElementById('comment-text');
    const providerSelect = document.getElementById('provider-select'); 
    const providerButton = document.getElementById('provider-button');
    const providerMenu = document.getElementById('provider-menu');
    const providerLabel = document.getElementById('provider-label');
    const dropdownBackdrop = document.getElementById('dropdown-backdrop');

    
    const messageBox = document.getElementById('customMessageBox');
    const messageText = document.getElementById('messageText');
    let messageTimeout;

    function showMessage(message, type = 'info', duration = 3000) {
        
        if (messageTimeout) {
            clearTimeout(messageTimeout);
        }

        messageText.textContent = message;
        messageBox.className = `message-box show ${type}`; 

        messageTimeout = setTimeout(() => {
            messageBox.classList.remove('show');
        }, duration);
    }


    
    const getSelectedProvider = () => {
        const fromQuery = urlParams.get('provider');
        if (fromQuery) return fromQuery;
        const saved = localStorage.getItem('va_provider');
        return saved || 'zoro';
    };

    const setSelectedProvider = (provider) => {
        if (providerSelect) providerSelect.value = provider;
        if (providerLabel) providerLabel.textContent = provider === 'animepahe' ? 'AnimePahe' : 'Zoro';
        localStorage.setItem('va_provider', provider);
    };

    const fetchVideoDetails = async () => {
        if (!animeId || !episodeNumber) return;

        const provider = getSelectedProvider();
        if (providerSelect) providerSelect.value = provider;

        const res = await fetch(`/anime/source/${animeId}/${episodeNumber}/${provider}`);
        const source = await res.json();
        console.log(source);
            
        if (Hls.isSupported()) {
            const hls = new Hls();
            hls.loadSource(source);
            hls.attachMedia(videoPlayer);
            hls.on(Hls.Events.MANIFEST_PARSED, function () {
                videoPlayer.play();
            });

            hls.on(Hls.Events.ERROR, function (event, data) {
                console.error('HLS error:', data);
            });
        } else if (videoPlayer.canPlayType('application/vnd.apple.mpegurl')) {
            videoPlayer.src = source;
            videoPlayer.addEventListener('loadedmetadata', function () {
                videoPlayer.play();
            });
        } else {
            console.error('HLS not supported in this browser.');
        }

    const episodeRes = await fetch(`/anime/episodes/${animeId}`);
        const episodeData = await episodeRes.json()
        const episode = episodeData[episodeNumber-1]

        videoTitle.classList.remove('ghost-loading', 'h-7', 'w-3/4');
        videoDescription.classList.remove('ghost-loading', 'h-16', 'w-full');

    const episodeList = document.getElementById('episode-list');
        if (episodeList) {
            episodeList.innerHTML = ''; 
            episodeData.map((ep, index) => {
                const episodeItem = document.createElement('div');
                if (episode.number == index+1) {
                    episodeItem.className = 'glass-ui p-3 rounded-md mb-2 cursor-pointer bg-blue-700 hover:bg-blue-600 transition-colors';
                } else {
                    episodeItem.className = 'glass-ui p-3 rounded-md mb-2 cursor-pointer hover:bg-gray-700 transition-colors';
                }
                episodeItem.textContent = ep.title;
                episodeItem.onclick = () => {
            const prov = getSelectedProvider();
            window.location.href = `/watch?id=${animeId}&episode=${index+1}&provider=${encodeURIComponent(prov)}`;
                };
                episodeList.appendChild(episodeItem);
            })
        }

        videoTitle.textContent = episode.title;
        videoDescription.textContent = episode.overview;
    };

    
    const fetchComments = async (videoId) => {
        commentsList.innerHTML = ''; 
        try {
            const response = await fetch(`/get_comments/${videoId}`);
            const comments = await response.json();

            if (comments.length === 0) {
                commentsList.innerHTML = '<p class="text-gray-400">No comments yet. Be the first to comment!</p>';
                return;
            }

            comments.forEach(comment => {
                const commentDiv = document.createElement('div');
                commentDiv.className = 'glass-ui p-3 rounded-md mb-2';
                commentDiv.innerHTML = `
                    <p class="font-semibold text-pink-300">${comment.username}</p>
                    <p class="text-gray-200">${comment.comment_text}</p>
                    <p class="text-xs text-gray-500 mt-1">${new Date(comment.timestamp).toLocaleString()}</p>
                `;
                commentsList.appendChild(commentDiv);
            });
        } catch (error) {
            console.error('Error fetching comments:', error);
            commentsList.innerHTML = '<p class="text-red-400">Failed to load comments.</p>';
        }
    };

    
    commentForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const commentText = commentTextArea.value.trim();
        const userId = localStorage.getItem('user_id'); 

        if (!userId) {
            showMessage('Please sign in to post a comment using the Database account.', 'error');
            return;
        }

        if (!commentText) {
            showMessage('Comment cannot be empty.', 'error');
            return;
        }

        try {
            const response = await fetch('/add_comment', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ user_id: userId, video_id: animeId, comment_text: commentText }),
            });

            const data = await response.json();

            if (response.ok) {
                showMessage(data.message, 'success');
                commentTextArea.value = ''; 
                fetchComments(animeId); 
            } else {
                showMessage(`Failed to post comment: ${data.message}`, 'error');
            }
        } catch (error) {
            console.error('Error posting comment:', error);
            showMessage('An unexpected error occurred while posting comment. Ensure backend is running.', 'error');
        }
    });

    
    const openMenu = () => {
        if (!providerMenu || !dropdownBackdrop) return;
        providerMenu.classList.remove('hidden');
        dropdownBackdrop.classList.remove('hidden');
    };

    const closeMenu = () => {
        if (!providerMenu || !dropdownBackdrop) return;
        providerMenu.classList.add('hidden');
        dropdownBackdrop.classList.add('hidden');
    };

    if (providerButton) {
        providerButton.addEventListener('click', (e) => {
            e.stopPropagation();
            if (providerMenu.classList.contains('hidden')) openMenu(); else closeMenu();
        });
    }

    if (dropdownBackdrop) {
        dropdownBackdrop.addEventListener('click', () => closeMenu());
    }

    if (providerMenu) {
        providerMenu.querySelectorAll('[data-value]').forEach(btn => {
            btn.addEventListener('click', () => {
                const prov = btn.getAttribute('data-value');
                setSelectedProvider(prov);
                closeMenu();
                if (animeId && episodeNumber) {
                    const url = new URL(window.location.href);
                    url.searchParams.set('provider', prov);
                    window.location.href = url.toString();
                }
            });
        });
    }

    
    setSelectedProvider(getSelectedProvider());

    
    fetchVideoDetails();
    if (animeId) {
        fetchComments(animeId);
    } else {
        commentsList.innerHTML = '<p class="text-red-400">Video ID not found for comments.</p>';
    }

    // Example: Remove episode list ghost loading (assuming episodes are loaded by watch.js or another script)
    // moved inside fetchVideoDetails function to reduce API calls --scribl

    // Example: Remove likes/dislikes ghost loading
    document.getElementById('likes-count').classList.remove('ghost-loading', 'h-4', 'w-8');
    document.getElementById('dislikes-count').classList.remove('ghost-loading', 'h-4', 'w-8');
    document.getElementById('likes-count').textContent = '1.2K'; // Placeholder
    document.getElementById('dislikes-count').textContent = '50'; // Placeholder
});