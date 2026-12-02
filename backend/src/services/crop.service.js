const prisma = require('../config/database');
const ApiError = require('../utils/ApiError');
const { getPagination, buildMeta } = require('../utils/pagination');
const { toNum } = require('../utils/helpers');
const { audit } = require('../utils/activity');

const include = {
  crop: { include: { category: true } },
  farmer: { select: { id: true, name: true, phone: true, farmerProfile: true } },
};

const sorts = {
  newest: { createdAt: 'desc' },
  oldest: { createdAt: 'asc' },
  price_asc: { pricePerKg: 'asc' },
  price_desc: { pricePerKg: 'desc' },
};

function buildWhere(q, base) {
  const where = { ...base };
  const and = [];
  if (q.search) {
    const s = String(q.search);
    and.push({
      OR: [
        { title: { contains: s, mode: 'insensitive' } },
        { description: { contains: s, mode: 'insensitive' } },
        { crop: { name: { contains: s, mode: 'insensitive' } } },
      ],
    });
  }
  const categoryId = toNum(q.categoryId);
  if (categoryId) and.push({ crop: { categoryId } });
  const cropId = toNum(q.cropId);
  if (cropId) where.cropId = cropId;
  if (q.district) where.district = { equals: String(q.district), mode: 'insensitive' };
  const min = toNum(q.minPrice);
  const max = toNum(q.maxPrice);
  if (min !== undefined || max !== undefined) {
    where.pricePerKg = {};
    if (min !== undefined) where.pricePerKg.gte = min;
    if (max !== undefined) where.pricePerKg.lte = max;
  }
  if (and.length) where.AND = and;
  return where;
}

async function run(q, base) {
  const { page, limit, skip } = getPagination(q);
  const where = buildWhere(q, base);
  const [items, total] = await Promise.all([
    prisma.cropListing.findMany({ where, include, orderBy: sorts[q.sort] || sorts.newest, skip, take: limit }),
    prisma.cropListing.count({ where }),
  ]);
  return { items, meta: buildMeta(page, limit, total) };
}

// Public marketplace: only AVAILABLE listings from active farmers
const listPublic = (q) => run(q, { status: 'AVAILABLE', farmer: { status: 'ACTIVE' } });

// Farmer's own listings (any status)
const listMine = (q, user) => {
  const base = { farmerId: user.id };
  if (['AVAILABLE', 'OUT_OF_STOCK', 'INACTIVE'].includes(q.status)) base.status = q.status;
  return run(q, base);
};

async function getById(id) {
  const listing = await prisma.cropListing.findUnique({ where: { id }, include });
  if (!listing) throw new ApiError(404, 'Crop listing not found');
  return listing;
}

async function create(data, user) {
  const crop = await prisma.crop.findUnique({ where: { id: data.cropId } });
  if (!crop) throw new ApiError(400, 'Selected crop does not exist');
  const listing = await prisma.cropListing.create({
    data: { ...data, imageUrl: data.imageUrl || null, farmerId: user.id },
    include,
  });
  await audit(user.id, 'CREATE', 'CropListing', listing.id, { title: listing.title });
  return listing;
}

async function ownedOrAdmin(id, user) {
  const listing = await prisma.cropListing.findUnique({ where: { id } });
  if (!listing) throw new ApiError(404, 'Crop listing not found');
  if (listing.farmerId !== user.id && user.role !== 'ADMIN') {
    throw new ApiError(403, 'You can only change your own listings');
  }
  return listing;
}

async function update(id, data, user) {
  await ownedOrAdmin(id, user);
  if (data.cropId) {
    const crop = await prisma.crop.findUnique({ where: { id: data.cropId } });
    if (!crop) throw new ApiError(400, 'Selected crop does not exist');
  }
  const listing = await prisma.cropListing.update({ where: { id }, data, include });
  await audit(user.id, 'UPDATE', 'CropListing', id);
  return listing;
}

async function remove(id, user) {
  await ownedOrAdmin(id, user);
  await prisma.cropListing.delete({ where: { id } });
  await audit(user.id, 'DELETE', 'CropListing', id);
}

module.exports = { listPublic, listMine, getById, create, update, remove };
