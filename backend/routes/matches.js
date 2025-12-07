const express = require('express');
const router = express.Router();
const matchController = require('../controllers/matchController');
const auth = require('../middleware/auth');

router.get('/', auth, matchController.listMatches);
router.post('/confirm', auth, matchController.confirmMatch);
router.post('/trigger', auth, matchController.triggerMatching); // to manually test

module.exports = router;

