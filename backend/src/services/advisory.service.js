const prisma = require('../config/database');
const ApiError = require('../utils/ApiError');
const { getPagination, buildMeta } = require('../utils/pagination');
const { toNum } = require('../utils/helpers');
const { audit } = require('../utils/activity');

const include = {
  advisoryCategory: true,
  cropCategory: true,
  author: { select: { id: true, name: true, officerProfile: true } },
};

function buildWhere(q, base) {
  const where = { ...base };
  if (q.search) {
    const s = String(q.search);
    where.OR = [
      { title: { contains: s, mode: 'insensitive' } },
      { summary: { contains: s, mode: 'insensitive' } },
      { content: { contains: s, mode: 'insensitive' } },
    ];
  }
  const a = toNum(q.advisoryCategoryId);
  const c = toNum(q.cropCategoryId);
  if (a) where.advisoryCategoryId = a;
  if (c) where.cropCategoryId = c;
  if (['DRAFT', 'PUBLISHED'].includes(q.status) && !base.status) where.status = q.status;
  return where;
}

async function run(q, base) {
  const { page, limit, skip } = getPagination(q);
  const where = buildWhere(q, base);
  const [items, total] = await Promise.all([
    prisma.cropAdvisory.findMany({
      where,
      include,
      orderBy: [{ publishedAt: 'desc' }, { createdAt: 'desc' }],
      skip,
      take: limit,
    }),
    prisma.cropAdvisory.count({ where }),
  ]);
  return { items, meta: buildMeta(page, limit, total) };
}

const listPublished = (q) => run(q, { status: 'PUBLISHED' });

// Officers see their own advisories (drafts included); admins see all
const listManage = (q, user) => run(q, user.role === 'ADMIN' ? {} : { authorId: user.id });

async function getById(id, user) {
  const adv = await prisma.cropAdvisory.findUnique({ where: { id }, include });
  if (!adv) throw new ApiError(404, 'Advisory not found');
  if (adv.status !== 'PUBLISHED') {
    const allowed = user && (user.role === 'ADMIN' || adv.authorId === user.id);
    if (!allowed) throw new ApiError(404, 'Advisory not found'); // hide drafts
  }
  return adv;
}

async function ownedOrAdmin(id, user) {
  const adv = await prisma.cropAdvisory.findUnique({ where: { id } });
  if (!adv) throw new ApiError(404, 'Advisory not found');
  if (adv.authorId !== user.id && user.role !== 'ADMIN') {
    throw new ApiError(403, 'You can only change your own advisories');
  }
  return adv;
}

async function notifyFarmers(adv) {
  const farmers = await prisma.user.findMany({ where: { role: 'FARMER', status: 'ACTIVE' }, select: { id: true } });
  if (!farmers.length) return;
  await prisma.notification.createMany({
    data: farmers.map((f) => ({
      userId: f.id,
      title: 'New crop advisory',
      message: `"${adv.title}" has been published.`,
    })),
  });
}

async function create(data, user) {
  const adv = await prisma.cropAdvisory.create({
    data: {
      ...data,
      authorId: user.id,
      publishedAt: data.status === 'PUBLISHED' ? new Date() : null,
    },
    include,
  });
  await audit(user.id, 'CREATE', 'CropAdvisory', adv.id, { status: adv.status });
  if (adv.status === 'PUBLISHED') await notifyFarmers(adv);
  return adv;
}

async function update(id, data, user) {
  const existing = await ownedOrAdmin(id, user);
  const patch = { ...data };
  const justPublished = data.status === 'PUBLISHED' && existing.status !== 'PUBLISHED';
  if (justPublished) patch.publishedAt = new Date();
  if (data.status === 'DRAFT') patch.publishedAt = null;
  const adv = await prisma.cropAdvisory.update({ where: { id }, data: patch, include });
  await audit(user.id, 'UPDATE', 'CropAdvisory', id);
  if (justPublished) await notifyFarmers(adv);
  return adv;
}

async function remove(id, user) {
  await ownedOrAdmin(id, user);
  await prisma.cropAdvisory.delete({ where: { id } });
  await audit(user.id, 'DELETE', 'CropAdvisory', id);
}

module.exports = { listPublished, listManage, getById, create, update, remove };
