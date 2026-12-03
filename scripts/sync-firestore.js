// Automated sync script: reads JSON data files from this repo and writes
// them to Firestore, run on a schedule via GitHub Actions instead of the
// manual "Import JSON -> Firebase" button in admin.
//
// Safety rule (same as the admin panel fix): for items that ALREADY exist
// in Firestore, images, galleries and descriptions are preserved for editors.
// An explicit seed-description repair applies only when the saved text and
// source still exactly match the recorded original import.

const admin = require('firebase-admin');
const fs = require('fs');
const path = require('path');
const { isDeepStrictEqual } = require('node:util');
const { directoryKeys } = require('./directory-keys');
const { seedDescriptionRepair } = require('./seed-description-repairs');
const browseEnrichment = require('../data/subcategory-enrichment.json');

function mergeBrowseFields(existing = {}, seed = {}, extra = {}) {
  const tags = Array.from(new Set([existing.tags, seed.tags, extra.tags].flatMap(value => Array.isArray(value) ? value : [])));
  const evidence = [existing.categoryEvidence, seed.categoryEvidence, extra.categoryEvidence].flatMap(value => Array.isArray(value) ? value : []);
  const unique = Array.from(new Map(evidence.map(value => [`${value.category}:${value.sourceUrl}`, value])).values());
  return { ...(tags.length ? { tags } : {}), ...(unique.length ? { categoryEvidence: unique } : {}) };
}

const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY);

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});

const db = admin.firestore();

const PROTECTED_FIELDS = ['image', 'gallery', 'description', 'imageCredit', 'imageSourceUrl', 'imageLicense', 'imageLicenseUrl', 'imageIsIllustrative', 'imageRightsConfirmed', 'imageChanges'];
// Correct six broken seed images only when the live listing still points at
// the original broken Unsplash asset. Admin-selected replacements are safe.
const HIDDEN_GEM_IMAGE_REPAIRS = {
  'ye-olde-cheshire-cheese': '/photo-2245436',
  'roupell-street': '/photo-1580216238756-c1eddb2f7b95',
  'denis-severs-house': '/photo-1513519245088-0e12902e9313',
  'eel-pie-island': '/photo-1601999209975-77c8e5c6f8b6',
  'woburn-walk': '/photo-1580216238756-c1eddb2f7b95',
  'farm-place-notting-hill': '/photo-1580216238756-c1eddb2f7b95',
};
// Nightlife enrichment and partnership details are maintained in admin. The
// scheduled seed sync must not roll them back on an existing listing.
const NIGHTLIFE_ADMIN_FIELDS = [
  'listingStatus', 'partnerConfirmed', 'contactStatus', 'tapRating', 'tapReview',
  'tapOfferText', 'tapOfferUrl', 'tapOfferExpires', 'tonightEventName',
  'tonightEventDate', 'eventUrl', 'musicType', 'priceRange', 'openingNights',
  'websiteUrl', 'bookingUrl', 'instagramUrl', 'tiktokUrl', 'nearestStation',
  'vibe', 'audience', 'agePolicy', 'imageCredit', 'imageIsIllustrative',
];
const REVIEW_FIELDS = [
  'publishStatus', 'verifiedAt', 'sourceUrl', 'ticketUrl', 'cancelled',
  'imageRightsConfirmed', 'partnerConfirmed', 'partnerAgreementRef',
  'terms', 'redemptionInstructions', 'validFrom', 'validUntil',
];

// Maps a data/<file>.json name to its actual Firestore collection name.
// Mirrors getCollectionName() in the admin panel.
const COLLECTION_MAP = {
  'hidden-gems': 'hiddenGems',
};

function getCollectionName(section) {
  return COLLECTION_MAP[section] || section;
}

function slugify(str) {
  return str.toString().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

async function syncSection(sectionFile) {
  const filePath = path.join(__dirname, '..', 'data', `${sectionFile}.json`);
  if (!fs.existsSync(filePath)) {
    console.log(`Skipped ${sectionFile} - file not found`);
    return;
  }

  const raw = fs.readFileSync(filePath, 'utf-8');
  const data = JSON.parse(raw);
  const supplements = path.join(__dirname, '..', 'data', 'supplements');
  const extra = fs.existsSync(supplements) ? fs.readdirSync(supplements)
    .filter(name => name.startsWith(sectionFile + '-') && name.endsWith('.json'))
    .flatMap(name => JSON.parse(fs.readFileSync(path.join(supplements, name), 'utf8')).items || []) : [];
  // Old seed files sometimes repeat the same stable ID. Coalesce those rows
  // in their original order, matching the previous merge-write behaviour.
  // Supplements must still never collide with a seed or another new card.
  const baseRows = data.items || data.venues || (Array.isArray(data) ? data : []);
  const coalesced = new Map();
  baseRows.forEach((row, i) => {
    const id = row.id || slugify(row.name || `item-${i}`);
    coalesced.set(id, { ...coalesced.get(id), ...row, id });
  });
  const items = [...coalesced.values(), ...extra];
  if (new Set(items.map((item, i) => item.id || slugify(item.name || `item-${i}`))).size !== items.length) throw new Error(`Duplicate seed IDs in ${sectionFile}`);
  if (!items.length) {
    console.log(`Skipped ${sectionFile} - no items`);
    return;
  }

  const collectionName = getCollectionName(sectionFile);
  const colRef = db.collection(collectionName);

  const existingSnap = await colRef.get();
  const existingById = new Map(existingSnap.docs.map(d => [d.id, d.data()]));
  const existingIds = new Set(existingById.keys());

  // The broad FSA nightlife import was withdrawn. Remove only its previously
  // synced documents that are no longer in the JSON, leaving curated and
  // admin-created nightlife listings alone.
  if (sectionFile === 'nightlife') {
    const desiredIds = new Set(items.map((item, i) => item.id || slugify(item.name || `item-${i}`)));
    const withdrawn = existingSnap.docs.filter(d =>
      d.id.startsWith('fsa-') &&
      d.data().sourceName === 'Food Standards Agency' &&
      !desiredIds.has(d.id)
    );
    for (let offset = 0; offset < withdrawn.length; offset += 400) {
      const cleanup = db.batch();
      withdrawn.slice(offset, offset + 400).forEach(d => cleanup.delete(d.ref));
      await cleanup.commit();
    }
    if (withdrawn.length) console.log(`nightlife: removed ${withdrawn.length} withdrawn FSA listings`);
  }

  // Load tombstones for this collection - items deliberately deleted in
  // admin that must NOT be re-added just because they're still present in
  // the JSON file. Without this check, every deleted item would silently
  // come back on the next scheduled sync run.
  const tombstoneSnap = await db.collection('deletedItems')
    .where('collection', '==', collectionName)
    .get();
  const deletedIds = new Set(tombstoneSnap.docs.map(d => d.data().itemId));

  let batch = db.batch();
  let count = 0;
  let batchBytes = 0;
  async function enqueue(ref, value) {
    const bytes = Buffer.byteLength(JSON.stringify(value), 'utf8');
    if (count && (count >= 100 || batchBytes + bytes > 4 * 1024 * 1024)) {
      await batch.commit(); batch = db.batch(); count = 0; batchBytes = 0;
    }
    batch.set(ref, value, { merge: true });
    count++; batchBytes += bytes;
  }
  let added = 0;
  let updated = 0;
  let skippedDeleted = 0;
  let unchanged = 0;

  for (let i = 0; i < items.length; i++) {
    const item = { ...items[i] };
    const id = item.id || slugify(item.name || `item-${i}`);
    const saved = existingById.get(id) || {};
    Object.assign(item, mergeBrowseFields(saved, item, (browseEnrichment[collectionName] || {})[id]));

    if (!existingIds.has(id) && deletedIds.has(id)) {
      skippedDeleted++;
      continue;
    }

    const ref = colRef.doc(id);

    if (existingIds.has(id)) {
      PROTECTED_FIELDS.forEach(f => delete item[f]);
      if (sectionFile === 'nightlife') NIGHTLIFE_ADMIN_FIELDS.forEach(f => delete item[f]);
      if (sectionFile === 'events' || sectionFile === 'offers') REVIEW_FIELDS.forEach(f => delete item[f]);
      const existing = existingById.get(id);
      // Preserve an editor's category choices. Browse aliases add relevant
      // groups without rewriting the original classification or text.
      for (const field of ['category', 'section', 'shoppingCategory']) {
        if (existing[field] !== undefined) item[field] = existing[field];
      }
      Object.assign(item, seedDescriptionRepair(sectionFile, id, existing, items[i]));
      if (sectionFile === 'hidden-gems' &&
          HIDDEN_GEM_IMAGE_REPAIRS[id] &&
          new URL(existing.image || 'https://example.invalid').pathname === HIDDEN_GEM_IMAGE_REPAIRS[id]) {
        for (const field of ['image', 'imageCredit', 'imageSourceUrl', 'imageLicense', 'imageLicenseUrl']) {
          item[field] = items[i][field];
        }
      }
      // A venue photo was corrected after its initial import. Apply only if
      // the document still has the original image; an admin replacement wins.
      if (sectionFile === 'nightlife' && id === 'wd-q112961350' &&
          existing.image === 'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/bb/13-17_Byward_Street%2C_City_of_London_%28I%29.jpg/960px-13-17_Byward_Street%2C_City_of_London_%28I%29.jpg') {
        for (const field of ['image', 'imageCredit', 'imageSourceUrl', 'imageLicense', 'imageLicenseUrl']) {
          item[field] = items[i][field];
        }
      }
      // Coordinates corrected by an editor take precedence over source data.
      // The seed backfill fills only listings with no saved pair.
      if (Number.isFinite(Number(existing.latitude)) && Number.isFinite(Number(existing.longitude)) &&
          existing.latitude != null && existing.longitude != null) {
        delete item.latitude;
        delete item.longitude;
      }
      if (['places', 'food', 'nightlife', 'kids', 'hotels', 'shopping'].includes(sectionFile)) {
        item.directoryKeys = directoryKeys({ ...existing, ...item }, sectionFile);
      }
      const changes = Object.fromEntries(Object.entries(item).filter(([key, value]) =>
        !isDeepStrictEqual(value, existing[key])
      ));
      if (Object.keys(changes).length === 0) {
        unchanged++;
        continue;
      }
      await enqueue(ref, changes);
      updated++;
    } else {
      if (['places', 'food', 'nightlife', 'kids', 'hotels', 'shopping'].includes(sectionFile)) item.directoryKeys = directoryKeys(item, sectionFile);
      await enqueue(ref, { ...item, order: i });
      added++;
    }

  }

  if (count > 0) await batch.commit();
  // Admin-created cards may not have a seed row. Update only their browse
  // metadata and index keys, leaving all authored fields intact.
  const seedIds = new Set(items.map((item, i) => item.id || slugify(item.name || `item-${i}`)));
  for (const [id, existing] of existingById) {
    if (seedIds.has(id)) continue;
    const extra = (browseEnrichment[collectionName] || {})[id] || {};
    const patch = mergeBrowseFields(existing, {}, extra);
    if (['places', 'food', 'nightlife', 'kids', 'hotels', 'shopping'].includes(sectionFile)) patch.directoryKeys = directoryKeys({ ...existing, ...patch }, sectionFile);
    if (Object.entries(patch).some(([key, value]) => !isDeepStrictEqual(value, existing[key]))) await colRef.doc(id).set(patch, { merge: true });
  }
  console.log(`${sectionFile}: ${added} new, ${updated} changed, ${unchanged} unchanged, ${skippedDeleted} skipped (previously deleted)`);
}

const SECTIONS = [
  'places', 'food', 'shopping', 'nightlife', 'hotels', 'kids',
  'muslim', 'emergency', 'offers', 'hidden-gems', 'trending',
  'sports', 'guides', 'events', 'theatre', 'universities',
  'daytrips', 'music',
];

async function main() {
  console.log('Starting scheduled Firestore sync...');
  // Inspect the existing database before writing; never create/reconfigure it.
  const { FirestoreAdminClient } = require('@google-cloud/firestore').v1;
  const metadataClient = new FirestoreAdminClient({
    projectId: serviceAccount.project_id,
    credentials: { client_email: serviceAccount.client_email, private_key: serviceAccount.private_key },
  });
  const [metadata] = await metadataClient.getDatabase({ name: `projects/${serviceAccount.project_id}/databases/(default)` });
  console.log(`Existing Firestore database: type=${metadata.type}, edition=${metadata.databaseEdition || 'STANDARD (default)'}`);
  await metadataClient.close();
  let failures = 0;
  for (const section of SECTIONS) {
    try {
      await syncSection(section);
    } catch (e) {
      console.error(`Error syncing ${section}:`, e.message);
      failures++;
    }
  }
  console.log(`Sync complete with ${failures} failed sections.`);
  process.exitCode = failures ? 1 : 0;
}

main().catch(error => { console.error('Sync preflight failed:', error.message); process.exitCode = 1; });
