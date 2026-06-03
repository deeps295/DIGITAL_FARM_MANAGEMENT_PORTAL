const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const getAlerts = async (req, res) => {
  const where = req.user.role === 'ADMIN' ? {} : { userId: req.user.id };
  const alerts = await prisma.alert.findMany({ where, orderBy: { createdAt: 'desc' } });
  res.json(alerts);
};

const markRead = async (req, res) => {
  await prisma.alert.update({ where: { id: Number(req.params.id) }, data: { isRead: true } });
  res.json({ message: 'Marked as read' });
};

const markAllRead = async (req, res) => {
  await prisma.alert.updateMany({ where: { userId: req.user.id }, data: { isRead: true } });
  res.json({ message: 'All marked as read' });
};

module.exports = { getAlerts, markRead, markAllRead };
