const Match = require('../models/Match');
const Item = require('../models/Item');
const auth = require('../middleware/auth');
const { rebuildAllMatches } = require('../utils/matching');

exports.listMatches = async (req, res) => {
  try {
    // Get matches for the authenticated user's items
    const userId = req.user?.id;
    let matches;
    
    if (userId) {
      // Get user's items
      const userItems = await Item.find({ postedBy: userId });
      const itemIds = userItems.map(item => item._id);
      
      matches = await Match.find({
        $or: [
          { lostItemId: { $in: itemIds } },
          { foundItemId: { $in: itemIds } }
        ]
      })
      .populate({ path: 'lostItemId', populate: { path: 'postedBy', select: 'name email phoneNumber' } })
      .populate({ path: 'foundItemId', populate: { path: 'postedBy', select: 'name email phoneNumber' } })
      .sort({ finalScore: -1 });
    } else {
      matches = await Match.find()
        .populate({ path: 'lostItemId', populate: { path: 'postedBy', select: 'name email phoneNumber' } })
        .populate({ path: 'foundItemId', populate: { path: 'postedBy', select: 'name email phoneNumber' } })
        .sort({ finalScore: -1 });
    }
    
    res.json(matches);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.confirmMatch = async (req, res) => {
  try {
    const { matchId } = req.body;
    const match = await Match.findById(matchId);
    
    if (!match) {
      return res.status(404).json({ error: 'Match not found' });
    }
    
    match.status = 'CONFIRMED';
    match.confirmedBy = req.user.id;
    await match.save();
    
    // Update both items status to RESOLVED
    await Item.findByIdAndUpdate(match.lostItemId, { status: 'RESOLVED' });
    await Item.findByIdAndUpdate(match.foundItemId, { status: 'RESOLVED' });
    
    res.json({ message: 'Match confirmed', match });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.triggerMatching = async (req, res) => {
  try {
    const created = await rebuildAllMatches();
    res.json({ message: 'Matching process completed', created: created.length });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};