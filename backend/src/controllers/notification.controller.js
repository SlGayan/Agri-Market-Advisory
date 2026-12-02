const prisma = require('../config/database');
const asyncHandler = require('../utils/asyncHandler');
const { success } = require('../utils/apiResponse');
const { toId } = require('../utils/helpers');

exports.list = asyncHandler(async (req, res) => {
  const [items, unread] = await Promise.all([
    prisma.notification.findMany({ where: { userId: req.user.id }, orderBy: { createdAt: 'desc' }, take: 50 }),
    prisma.notification.count({ where: { userId: req.user.id, isRead: false } }),
  ]);
  success(res, items, 'Notifications retrieved successfully', 200, { unread });
});

exports.markRead = asyncHandler(async (req, res) => {
  await prisma.notification.updateMany({ where: { id: toId(req.params.id), userId: req.user.id }, data: { isRead: true } });
  success(res, null, 'Notification marked as read');
});

exports.markAllRead = asyncHandler(async (req, res) => {
  await prisma.notification.updateMany({ where: { userId: req.user.id, isRead: false }, data: { isRead: true } });
  success(res, null, 'All notifications marked as read');
});
