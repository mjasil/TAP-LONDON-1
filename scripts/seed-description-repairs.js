const repairs = require('../data/seed-description-repairs.json');

// Correct a known imported description without replacing later editor changes.
function seedDescriptionRepair(section, id, existing, desired) {
  const previous = repairs[section]?.[id];
  if (!previous || typeof desired.description !== 'string') return {};
  if (existing.description !== previous.description) return {};
  if (existing.sourceUrl !== previous.sourceUrl || desired.sourceUrl !== previous.sourceUrl) return {};
  return { description: desired.description };
}

module.exports = { seedDescriptionRepair };
