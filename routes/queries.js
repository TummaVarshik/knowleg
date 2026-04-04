const express = require('express');
const { askQuestion, getQueryHistory } = require('../controllers/queryController');

const router = express.Router();

router.post('/ask', askQuestion);
router.get('/history', getQueryHistory);

module.exports = router;
