const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const getTreatments = async (req, res) => {
  const treatments = await prisma.treatment.findMany({
    include: { animal: true },
    orderBy: { createdAt: 'desc' },
  });
  res.json(treatments);
};

const createTreatment = async (req, res) => {
  const { animalId, drugName, dosage, method, startDate, endDate, withdrawalDays, notes } = req.body;
  const withdrawalEnd = new Date(endDate);
  withdrawalEnd.setDate(withdrawalEnd.getDate() + Number(withdrawalDays));

  const treatment = await prisma.treatment.create({
    data: {
      animalId: Number(animalId), drugName, dosage, method,
      startDate: new Date(startDate), endDate: new Date(endDate),
      withdrawalDays: Number(withdrawalDays), withdrawalEnd, notes,
    },
  });

  // Create withdrawal alert
  await prisma.alert.create({
    data: {
      userId: req.user.id,
      type: 'WITHDRAWAL',
      message: `Withdrawal period for ${drugName} on animal #${animalId} ends on ${withdrawalEnd.toDateString()}`,
    },
  });

  res.status(201).json(treatment);
};

const updateTreatment = async (req, res) => {
  const { drugName, dosage, method, startDate, endDate, withdrawalDays, notes } = req.body;
  const withdrawalEnd = new Date(endDate);
  withdrawalEnd.setDate(withdrawalEnd.getDate() + Number(withdrawalDays));
  const treatment = await prisma.treatment.update({
    where: { id: Number(req.params.id) },
    data: { drugName, dosage, method, startDate: new Date(startDate), endDate: new Date(endDate), withdrawalDays: Number(withdrawalDays), withdrawalEnd, notes },
  });
  res.json(treatment);
};

const deleteTreatment = async (req, res) => {
  await prisma.treatment.delete({ where: { id: Number(req.params.id) } });
  res.json({ message: 'Deleted' });
};

const getAMUReport = async (req, res) => {
  const { year, month } = req.query;
  const start = new Date(year, month ? month - 1 : 0, 1);
  const end = month ? new Date(year, month, 0) : new Date(year, 12, 0);
  const treatments = await prisma.treatment.findMany({
    where: { startDate: { gte: start, lte: end } },
    include: { animal: true },
  });
  const summary = treatments.reduce((acc, t) => {
    acc[t.drugName] = (acc[t.drugName] || 0) + 1;
    return acc;
  }, {});
  res.json({ treatments, summary });
};

module.exports = { getTreatments, createTreatment, updateTreatment, deleteTreatment, getAMUReport };
