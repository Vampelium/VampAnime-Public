const STORAGE_KEY = 'vampanime-progress';

/**
 * Get stored progress for a media ID.
 * @param {number} id - Anilist media ID.
 * @returns {number} Episodes watched.
 */
export function getProgress(id) {
  const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
  return data[id] || 0;
}

/**
 * Save progress for a media ID.
 * @param {number} id - Anilist media ID.
 * @param {number} episodes - Episodes watched.
 */
export function setProgress(id, episodes) {
  const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
  data[id] = episodes;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

/**
 * Get progress for all anime.
 * @returns {Object} Mapping of media ID to episodes watched.
 */
export function getAllProgress() {
  return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
}
