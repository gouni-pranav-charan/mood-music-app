const express = require('express');
const router = express.Router();
const { saveSession, getHistory, deleteSession } = require('../controllers/historyController');

router.post('/save', saveSession);
router.get('/', getHistory);
router.delete('/:id', deleteSession);

module.exports = router;
