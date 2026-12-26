const { searchStores } = require('../services/storeService');

async function searchStoresHandler(req, res, next) {
  try {
    const { q, lat, lng, refresh, budget, maxPrice } = req.query;
    const rawBudget = budget !== undefined && budget !== '' ? budget : maxPrice;
    const parsedBudget =
      rawBudget !== undefined && rawBudget !== '' && Number.isFinite(Number(rawBudget)) && Number(rawBudget) > 0
        ? Number(rawBudget)
        : null;

    const data = await searchStores({
      query: q,
      lat,
      lng,
      budget: parsedBudget,
      refresh: refresh === 'true' || refresh === '1',
    });

    return res.json(data);
  } catch (err) {
    return next(err);
  }
}

module.exports = { searchStoresHandler };
