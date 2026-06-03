const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const getDashboard = async (req, res) => {
  const animalWhere = req.user.role === 'FARMER' ? { farmerId: req.user.id } : {};
  const [totalAnimals, underTreatment, mrlTests, alerts, treatments] = await Promise.all([
    prisma.animal.count({ where: animalWhere }),
    prisma.treatment.count({ where: { endDate: { gte: new Date() } } }),
    prisma.mrlTest.findMany({ orderBy: { testedAt: 'desc' } }),
    prisma.alert.count({ where: { userId: req.user.id, isRead: false } }),
    prisma.treatment.findMany({ orderBy: { startDate: 'desc' }, take: 50 }),
  ]);

  const mrlViolations = mrlTests.filter(t => t.status === 'EXCEEDED').length;
  const complianceRate = mrlTests.length ? Math.round(((mrlTests.length - mrlViolations) / mrlTests.length) * 100) : 100;

  // Monthly AMU chart data (last 6 months)
  const now = new Date();
  const monthlyAMU = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const end = new Date(now.getFullYear(), now.getMonth() - i + 1, 0);
    const count = treatments.filter(t => new Date(t.startDate) >= d && new Date(t.startDate) <= end).length;
    monthlyAMU.push({ month: d.toLocaleString('default', { month: 'short' }), count });
  }

  // Withdrawal alerts
  const withdrawalAlerts = await prisma.treatment.findMany({
    where: { withdrawalEnd: { gte: new Date() } },
    include: { animal: true },
  });

  res.json({ totalAnimals, underTreatment, mrlViolations, unreadAlerts: alerts, complianceRate, monthlyAMU, withdrawalAlerts });
};

const getUsers = async (req, res) => {
  const users = await prisma.user.findMany({ select: { id: true, name: true, email: true, role: true, createdAt: true } });
  res.json(users);
};

const deleteUser = async (req, res) => {
  await prisma.user.delete({ where: { id: Number(req.params.id) } });
  res.json({ message: 'User deleted' });
};

module.exports = { getDashboard, getUsers, deleteUser };
