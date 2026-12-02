const prisma = require('../config/database');
const ApiError = require('../utils/ApiError');
const { getPagination, buildMeta } = require('../utils/pagination');
const { toNum, toDateOnly } = require('../utils/helpers');
const { audit } = require('../utils/activity');

const include = { crop: { include: { category: true } }, market: true };

function baseWhere(q) {
  const where = {};
  const cropId = toNum(q.cropId);
  const marketId = toNum(q.marketId);
  const categoryId = toNum(q.categoryId);
  if (cropId) where.cropId = cropId;
  if (marketId) where.marketId = marketId;
  if (categoryId || q.search) {
    where.crop = {};
    if (categoryId) where.crop.categoryId = categoryId;
    if (q.search) where.crop.name = { contains: String(q.search), mode: 'insensitive' };
  }
  return where;
}

// Raw price records (history / management table)
async function list(q) {
  const { page, limit, skip } = getPagination(q);
  const where = baseWhere(q);
  if (q.from || q.to) {
    where.recordedDate = {};
    if (q.from) where.recordedDate.gte = toDateOnly(q.from);
    if (q.to) where.recordedDate.lte = toDateOnly(q.to);
  }
  const [items, total] = await Promise.all([
    prisma.marketPrice.findMany({
      where,
      include: { ...include, recordedBy: { select: { id: true, name: true } } },
      orderBy: [{ recordedDate: 'desc' }, { id: 'desc' }],
      skip,
      take: limit,
    }),
    prisma.marketPrice.count({ where }),
  ]);
  return { items, meta: buildMeta(page, limit, total) };
}

// Latest price for every crop + market, with change compared with the previous record.
async function latest(q) {
  const { page, limit, skip } = getPagination(q);
  const where = baseWhere(q);
  const since = new Date();
  since.setUTCDate(since.getUTCDate() - 60); // look back 60 days only
  where.recordedDate = { gte: toDateOnly(since) };

  const rows = await prisma.marketPrice.findMany({
    where,
    include,
    orderBy: [{ recordedDate: 'desc' }, { id: 'desc' }],
  });

  const groups = new Map();
  for (const r of rows) {
    const key = `${r.cropId}-${r.marketId}`;
    const g = groups.get(key) || [];
    if (g.length < 2) g.push(r);
    groups.set(key, g);
  }

  let result = [...groups.values()].map(([cur, prev]) => {
    const change = prev ? +(cur.pricePerKg - prev.pricePerKg).toFixed(2) : null;
    return {
      id: cur.id,
      crop: cur.crop,
      market: cur.market,
      pricePerKg: cur.pricePerKg,
      unit: cur.unit,
      source: cur.source,
      recordedDate: cur.recordedDate,
      previousPrice: prev ? prev.pricePerKg : null,
      change,
      changePercent: prev && prev.pricePerKg ? +((change / prev.pricePerKg) * 100).toFixed(1) : null,
    };
  });

  result.sort((a, b) => a.crop.name.localeCompare(b.crop.name) || a.market.name.localeCompare(b.market.name));
  const total = result.length;
  result = result.slice(skip, skip + limit);
  return { items: result, meta: buildMeta(page, limit, total) };
}

// Time series for charts: [{ date, Dambulla: 220, Colombo: 240 }, ...]
async function trend(q) {
  const cropId = toNum(q.cropId);
  if (!cropId) throw new ApiError(400, 'cropId is required');
  const days = Math.min(toNum(q.days) || 30, 365);
  const since = new Date();
  since.setUTCDate(since.getUTCDate() - days);
  const where = { cropId, recordedDate: { gte: toDateOnly(since) } };
  if (q.marketIds) {
    const ids = String(q.marketIds).split(',').map(Number).filter(Boolean);
    if (ids.length) where.marketId = { in: ids };
  }
  const rows = await prisma.marketPrice.findMany({
    where,
    include: { market: true },
    orderBy: { recordedDate: 'asc' },
  });
  const byDate = new Map();
  const markets = new Set();
  for (const r of rows) {
    const date = r.recordedDate.toISOString().slice(0, 10);
    const point = byDate.get(date) || { date };
    point[r.market.name] = r.pricePerKg;
    markets.add(r.market.name);
    byDate.set(date, point);
  }
  return { markets: [...markets], series: [...byDate.values()] };
}

// Same crop, latest price in each market
async function compare(q) {
  const cropId = toNum(q.cropId);
  if (!cropId) throw new ApiError(400, 'cropId is required');
  const { items } = await latest({ cropId, limit: 100 });
  return items.map((i) => ({
    market: i.market.name,
    pricePerKg: i.pricePerKg,
    change: i.change,
    recordedDate: i.recordedDate,
  }));
}

async function getById(id) {
  const price = await prisma.marketPrice.findUnique({ where: { id }, include });
  if (!price) throw new ApiError(404, 'Market price not found');
  return price;
}

async function create(data, user) {
  const price = await prisma.marketPrice.create({
    data: { ...data, recordedDate: toDateOnly(data.recordedDate), recordedById: user.id },
    include,
  });
  await audit(user.id, 'CREATE', 'MarketPrice', price.id, { crop: price.crop.name, market: price.market.name });
  return price;
}

async function update(id, data, user) {
  await getById(id);
  if (data.recordedDate) data.recordedDate = toDateOnly(data.recordedDate);
  const price = await prisma.marketPrice.update({ where: { id }, data: { ...data, recordedById: user.id }, include });
  await audit(user.id, 'UPDATE', 'MarketPrice', id);
  return price;
}

async function remove(id, user) {
  await getById(id);
  await prisma.marketPrice.delete({ where: { id } });
  await audit(user.id, 'DELETE', 'MarketPrice', id);
}

module.exports = { list, latest, trend, compare, getById, create, update, remove };
