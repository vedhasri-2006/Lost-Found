const express = require('express');
const router = express.Router();
const itemController = require('../controllers/itemController');
const auth = require('../middleware/auth');
const upload = require('../middleware/upload');

router.post('/', auth, upload.single('image'), itemController.createItem);
router.get('/', itemController.getItems);
router.get('/my', auth, itemController.getMyItems);

module.exports = router;

