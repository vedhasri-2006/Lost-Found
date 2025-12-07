const Item = require('../models/Item');
const { findAndCreateMatchesForItem } = require('../utils/matching');

exports.createItem = async (req, res) => {
  try {
    const { type, title, description, location, date, contactPhone } = req.body;
    // For local uploads, use req.file.path; for Cloudinary, use req.file.path or uploaded URL
    const imageUrl = req.file ? `http://localhost:5000/${req.file.path}` : undefined;
    const item = await Item.create({
      type,
      title,
      description,
      location,
      date,
      contactPhone,
      imageUrl,
      postedBy: req.user.id,
    });
    // Run matching for the newly created item (non-blocking but awaited here to return suggestions)
    const matches = await findAndCreateMatchesForItem(item);
    res.json({ item, matches });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getItems = async (req, res) => {
  try {
    const { type } = req.query;
    const query = type ? { type, status: 'OPEN' } : { status: 'OPEN' };
    const items = await Item.find(query).populate('postedBy', 'name email').sort({ createdAt: -1 });
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getMyItems = async (req, res) => {
  try {
    const items = await Item.find({ postedBy: req.user.id }).sort({ createdAt: -1 });
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

