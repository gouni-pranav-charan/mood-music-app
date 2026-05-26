const express = require('express');
const router = express.Router();
const { fetchPlaylist } = require('../controllers/playlistController');

router.post('/fetch', fetchPlaylist);

module.exports = router;
