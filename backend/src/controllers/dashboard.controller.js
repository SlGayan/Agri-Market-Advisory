const prisma = require('../config/database');
const asyncHandler = require('../utils/asyncHandler');
const { success } = require('../utils/apiResponse');
const market = require('../services/market.service');

const countBy = (rows, keyFn) => {
  const m = {};
  rows.forEach((r) => { const k = keyFn(r); m[k] = (m[k] || 0) + 1; });
  return Object.entries(m).map(([name, value]) => ({ name, value }));
};

async function listingsByCategory() {
  const rows = await prisma.cropListing.findMany({ select: { crop: { select: { category: { select: { name: true } } } } } });
  return countBy(rows, (r) => r.crop.category.name);
}

async function admin() {
  const [byRole, listings, advisories, inquiries, activity] = await Promise.all([
    prisma.user.groupBy({ by: ['role'], _count: { _all: true } }),
    prisma.cropListing.count(),
    prisma.cropAdvisory.count({ where: { status: 'PUBLISHED' } }),
    prisma.inquiry.count(),
    prisma.auditLog.findMany({ orderBy: { createdAt: 'desc' }, take: 10, include: { user: { select: { name: true, role: true } } } }),
  ]);
  const roleCount = (r) => byRole.find((x) => x.role === r)?._count._all || 0;
  return {
    stats: {
      totalUsers: byRole.reduce((s, x) => s + x._count._all, 0),
      farmers: roleCount('FARMER'), buyers: roleCount('BUYER'), officers: roleCount('OFFICER'), admins: roleCount('ADMIN'),
      listings, publishedAdvisories: advisories, inquiries,
    },
    usersByRole: byRole.map((x) => ({ name: x.role, value: x._count._all })),
    listingsByCategory: await listingsByCategory(),
    recentActivity: activity,
  };
}

async function farmer(user) {
  const [total, active, inquiries, pending, advisories, prices] = await Promise.all([
    prisma.cropListing.count({ where: { farmerId: user.id } }),
    prisma.cropListing.count({ where: { farmerId: user.id, status: 'AVAILABLE' } }),
    prisma.inquiry.count({ where: { farmerId: user.id } }),
    prisma.inquiry.count({ where: { farmerId: user.id, status: 'PENDING' } }),
    prisma.cropAdvisory.findMany({ where: { status: 'PUBLISHED' }, orderBy: { publishedAt: 'desc' }, take: 4, include: { advisoryCategory: true } }),
    market.latest({ limit: 6 }),
  ]);
  return { stats: { listings: total, activeListings: active, inquiries, pendingInquiries: pending }, recentAdvisories: advisories, recentPrices: prices.items };
}

async function buyer(user) {
  const [available, inquiries, recentListings, recentInquiries] = await Promise.all([
    prisma.cropListing.count({ where: { status: 'AVAILABLE' } }),
    prisma.inquiry.count({ where: { buyerId: user.id } }),
    prisma.cropListing.findMany({ where: { status: 'AVAILABLE' }, orderBy: { createdAt: 'desc' }, take: 6, include: { crop: true, farmer: { select: { name: true } } } }),
    prisma.inquiry.findMany({ where: { buyerId: user.id }, orderBy: { createdAt: 'desc' }, take: 5, include: { listing: { select: { title: true } } } }),
  ]);
  return { stats: { availableProducts: available, inquiries }, recentListings, recentInquiries };
}

async function officer(user) {
  const where = user.role === 'ADMIN' ? {} : { authorId: user.id };
  const [published, drafts, byCat, announcements, cats] = await Promise.all([
    prisma.cropAdvisory.count({ where: { ...where, status: 'PUBLISHED' } }),
    prisma.cropAdvisory.count({ where: { ...where, status: 'DRAFT' } }),
    prisma.cropAdvisory.groupBy({ by: ['advisoryCategoryId'], where, _count: { _all: true } }),
    prisma.announcement.findMany({ orderBy: { createdAt: 'desc' }, take: 5 }),
    prisma.advisoryCategory.findMany(),
  ]);
  return {
    stats: { published, drafts, announcements: announcements.length },
    advisoriesByCategory: byCat.map((b) => ({ name: cats.find((c) => c.id === b.advisoryCategoryId)?.name, value: b._count._all })),
    recentAnnouncements: announcements,
  };
}

exports.get = asyncHandler(async (req, res) => {
  const fn = { ADMIN: () => admin(), FARMER: () => farmer(req.user), BUYER: () => buyer(req.user), OFFICER: () => officer(req.user) }[req.user.role];
  success(res, { role: req.user.role, ...(await fn()) }, 'Dashboard retrieved successfully');
});

exports.reports = asyncHandler(async (req, res) => {
  const [roles, listingStatus, inquiryStatus, advisoryStatus, prices, markets, byCategory] = await Promise.all([
    prisma.user.groupBy({ by: ['role'], _count: { _all: true } }),
    prisma.cropListing.groupBy({ by: ['status'], _count: { _all: true } }),
    prisma.inquiry.groupBy({ by: ['status'], _count: { _all: true } }),
    prisma.cropAdvisory.groupBy({ by: ['status'], _count: { _all: true } }),
    prisma.marketPrice.groupBy({ by: ['marketId'], _count: { _all: true } }),
    prisma.market.findMany(),
    listingsByCategory(),
  ]);
  const fmt = (rows, key) => rows.map((r) => ({ name: r[key], value: r._count._all }));
  success(res, {
    usersByRole: fmt(roles, 'role'),
    listingsByStatus: fmt(listingStatus, 'status'),
    inquiriesByStatus: fmt(inquiryStatus, 'status'),
    advisoriesByStatus: fmt(advisoryStatus, 'status'),
    priceRecordsByMarket: prices.map((p) => ({ name: markets.find((m) => m.id === p.marketId)?.name, value: p._count._all })),
    listingsByCategory: byCategory,
  }, 'Reports retrieved successfully');
});
