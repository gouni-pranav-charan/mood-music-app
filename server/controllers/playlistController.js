const axios = require('axios');

const YOUTUBE_API_BASE = 'https://www.googleapis.com/youtube/v3';

const fetchPlaylist = async (req, res, next) => {
  try {
    const { searchQuery, genres, mood, energy } = req.body;

    if (!searchQuery) {
      return res.status(400).json({ error: 'Search query is required.' });
    }

    const apiKey = process.env.YOUTUBE_API_KEY;
    if (!apiKey || apiKey === 'your_youtube_api_key_here') {
      return res.status(503).json({
        error: 'YouTube API key not configured.',
        hint: 'Add your YouTube Data API v3 key to server/.env'
      });
    }

    // Build a refined search query
    const genreStr = genres && genres.length > 0 ? genres.slice(0, 2).join(' ') : '';
    const finalQuery = `${searchQuery} ${genreStr} music playlist`.trim();

    // Search YouTube
    const searchResponse = await axios.get(`${YOUTUBE_API_BASE}/search`, {
      params: {
        part: 'snippet',
        q: finalQuery,
        type: 'video',
        videoCategoryId: '10', // Music category
        maxResults: 15,
        order: 'relevance',
        key: apiKey,
        safeSearch: 'moderate',
        videoEmbeddable: true
      }
    });

    const videoIds = searchResponse.data.items.map(item => item.id.videoId).join(',');

    // Get video details including duration
    const detailsResponse = await axios.get(`${YOUTUBE_API_BASE}/videos`, {
      params: {
        part: 'snippet,contentDetails,statistics',
        id: videoIds,
        key: apiKey
      }
    });

    const playlist = detailsResponse.data.items.map(video => ({
      videoId: video.id,
      title: video.snippet.title,
      channelTitle: video.snippet.channelTitle,
      thumbnail:
        video.snippet.thumbnails.medium?.url ||
        video.snippet.thumbnails.default?.url,
      duration: formatDuration(video.contentDetails.duration),
      viewCount: formatViewCount(video.statistics?.viewCount)
    }));

    res.json({
      success: true,
      data: {
        playlist,
        query: finalQuery,
        total: playlist.length
      }
    });

  } catch (error) {
    if (error.response?.status === 403) {
      return res.status(403).json({
        error: 'YouTube API quota exceeded or key invalid.',
        details: error.response?.data?.error?.message
      });
    }
    next(error);
  }
};

// Convert ISO 8601 duration to readable format
function formatDuration(isoDuration) {
  if (!isoDuration) return '?:??';
  const match = isoDuration.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!match) return '?:??';
  const hours = parseInt(match[1] || '0');
  const minutes = parseInt(match[2] || '0');
  const seconds = parseInt(match[3] || '0');
  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  }
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}

function formatViewCount(count) {
  if (!count) return '';
  const n = parseInt(count);
  if (n >= 1000000) return `${(n / 1000000).toFixed(1)}M views`;
  if (n >= 1000) return `${(n / 1000).toFixed(1)}K views`;
  return `${n} views`;
}

module.exports = { fetchPlaylist };
