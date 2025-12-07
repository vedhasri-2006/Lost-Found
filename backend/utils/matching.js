const Match = require('../models/Match');
const Item = require('../models/Item');

function normalize(text) {
  return (text || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
}

function jaccardSimilarity(aWords, bWords) {
  const a = new Set(aWords);
  const b = new Set(bWords);
  const intersection = new Set([...a].filter((x) => b.has(x)));
  const union = new Set([...a, ...b]);
  if (union.size === 0) return 0;
  return intersection.size / union.size;
}

function dateProximityScore(aDate, bDate) {
  if (!aDate || !bDate) return 0;
  const a = new Date(aDate).getTime();
  const b = new Date(bDate).getTime();
  const diffDays = Math.abs(a - b) / (1000 * 60 * 60 * 24);
  // Full score if same day, decays to 0 at 30+ days
  const score = Math.max(0, 1 - diffDays / 30);
  return score;
}

function locationScore(aLoc, bLoc) {
  if (!aLoc || !bLoc) return 0;
  const a = aLoc.toLowerCase();
  const b = bLoc.toLowerCase();
  if (a === b) return 1;
  if (a.includes(b) || b.includes(a)) return 0.6;
  return 0;
}

function computeScores(itemA, itemB) {
  const aWords = normalize(`${itemA.title} ${itemA.description}`);
  const bWords = normalize(`${itemB.title} ${itemB.description}`);
  const textScore = jaccardSimilarity(aWords, bWords);
  const timeScore = dateProximityScore(itemA.date, itemB.date);
  const locScore = locationScore(itemA.location, itemB.location);
  // Placeholder for image similarity (0..1). Could be added later.
  const imageScore = 0;
  // Weighted sum
  const finalScore = 0.6 * textScore + 0.2 * timeScore + 0.2 * locScore;
  return { textScore, imageScore, finalScore };
}

async function upsertMatch(lostItemId, foundItemId, scores) {
  const existing = await Match.findOne({ lostItemId, foundItemId });
  if (existing) {
    existing.textScore = scores.textScore;
    existing.imageScore = scores.imageScore;
    existing.finalScore = scores.finalScore;
    if (existing.status !== 'CONFIRMED') {
      existing.status = 'PENDING';
    }
    await existing.save();
    return existing;
  }
  return await Match.create({
    lostItemId,
    foundItemId,
    textScore: scores.textScore,
    imageScore: scores.imageScore,
    finalScore: scores.finalScore,
    status: 'PENDING',
  });
}

async function findOppositeTypeCandidates(item) {
  const oppositeType = item.type === 'LOST' ? 'FOUND' : 'LOST';
  return await Item.find({ type: oppositeType, status: 'OPEN' });
}

async function findAndCreateMatchesForItem(item, { threshold = 0.35 } = {}) {
  const candidates = await findOppositeTypeCandidates(item);
  const results = [];
  for (const candidate of candidates) {
    const lost = item.type === 'LOST' ? item : candidate;
    const found = item.type === 'FOUND' ? item : candidate;
    const scores = computeScores(lost, found);
    if (scores.finalScore >= threshold) {
      const match = await upsertMatch(lost._id, found._id, scores);
      results.push(match);
    }
  }
  // Sort desc by score for convenience
  results.sort((a, b) => (b.finalScore || 0) - (a.finalScore || 0));
  return results;
}

async function rebuildAllMatches({ threshold = 0.35 } = {}) {
  const openItems = await Item.find({ status: 'OPEN' });
  const created = [];
  for (const item of openItems) {
    const res = await findAndCreateMatchesForItem(item, { threshold });
    created.push(...res);
  }
  return created;
}

module.exports = {
  computeScores,
  findAndCreateMatchesForItem,
  rebuildAllMatches,
};


