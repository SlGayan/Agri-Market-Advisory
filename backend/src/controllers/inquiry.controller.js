const prisma = require('../config/database');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { success } = require('../utils/apiResponse');
const { getPagination, buildMeta } = require('../utils/pagination');
const { toId } = require('../utils/helpers');
const { audit, notify } = require('../utils/activity');

const include = {
  listing: { select: { id: true, title: true, pricePerKg: true, crop: { select: { name: true } } } },
  buyer: { select: { id: true, name: true, phone: true, email: true } },
  farmer: { select: { id: true, name: true, phone: true } },
};

exports.list = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const where = {};
  if (req.user.role === 'BUYER') where.buyerId = req.user.id;
  else if (req.user.role === 'FARMER') where.farmerId = req.user.id;
  else if (req.user.role !== 'ADMIN') throw new ApiError(403, 'You do not have access to inquiries');
  if (['PENDING', 'RESPONDED', 'CLOSED'].includes(req.query.status)) where.status = req.query.status;
  const [items, total] = await Promise.all([
    prisma.inquiry.findMany({ where, include, orderBy: { createdAt: 'desc' }, skip, take: limit }),
    prisma.inquiry.count({ where }),
  ]);
  success(res, items, 'Inquiries retrieved successfully', 200, buildMeta(page, limit, total));
});

exports.create = asyncHandler(async (req, res) => {
  const listing = await prisma.cropListing.findUnique({ where: { id: req.body.listingId } });
  if (!listing) throw new ApiError(404, 'Crop listing not found');
  if (listing.status !== 'AVAILABLE') throw new ApiError(400, 'This listing is not available');
  const inquiry = await prisma.inquiry.create({
    data: {
      listingId: listing.id,
      buyerId: req.user.id,
      farmerId: listing.farmerId,
      message: req.body.message,
      quantityKg: req.body.quantityKg ?? null,
    },
    include,
  });
  await notify(listing.farmerId, 'New buyer inquiry', `${req.user.name} asked about "${listing.title}".`);
  await audit(req.user.id, 'CREATE', 'Inquiry', inquiry.id);
  success(res, inquiry, 'Inquiry submitted successfully', 201);
});

exports.update = asyncHandler(async (req, res) => {
  const id = toId(req.params.id);
  const inq = await prisma.inquiry.findUnique({ where: { id } });
  if (!inq) throw new ApiError(404, 'Inquiry not found');
  const isAdmin = req.user.role === 'ADMIN';
  if (inq.farmerId !== req.user.id && !isAdmin) throw new ApiError(403, 'Only the farmer can respond to this inquiry');

  const data = { ...req.body };
  if (data.reply) {
    data.repliedAt = new Date();
    if (!data.status) data.status = 'RESPONDED';
  }
  const updated = await prisma.inquiry.update({ where: { id }, data, include });
  if (data.reply) await notify(inq.buyerId, 'Farmer replied to your inquiry', data.reply.slice(0, 120));
  await audit(req.user.id, 'UPDATE', 'Inquiry', id);
  success(res, updated, 'Inquiry updated successfully');
});

exports.remove = asyncHandler(async (req, res) => {
  const id = toId(req.params.id);
  const inq = await prisma.inquiry.findUnique({ where: { id } });
  if (!inq) throw new ApiError(404, 'Inquiry not found');
  if (inq.buyerId !== req.user.id && req.user.role !== 'ADMIN') {
    throw new ApiError(403, 'You can only delete your own inquiries');
  }
  await prisma.inquiry.delete({ where: { id } });
  await audit(req.user.id, 'DELETE', 'Inquiry', id);
  success(res, null, 'Inquiry deleted successfully');
});
