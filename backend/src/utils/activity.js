const prisma = require('../config/database');

// Audit log + notifications must never break the main request, so errors are only logged.
exports.audit = async (userId, action, entity, entityId, details) => {
  try {
    await prisma.auditLog.create({
      data: {
        userId: userId || null,
        action,
        entity,
        entityId: entityId != null ? String(entityId) : null,
        details: details || undefined,
      },
    });
  } catch (e) {
    console.error('Audit log failed:', e.message);
  }
};

exports.notify = async (userId, title, message) => {
  try {
    await prisma.notification.create({ data: { userId, title, message } });
  } catch (e) {
    console.error('Notification failed:', e.message);
  }
};
