const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const getMrlTests = async (req, res) => {
  const tests = await prisma.mrlTest.findMany({ include: { animal: true }, orderBy: { testedAt: 'desc' } });
  res.json(tests);
};

const createMrlTest = async (req, res) => {
  const { animalId, sampleType, antibioticTested, residueValue } = req.body;
  const limit = await prisma.mrlLimit.findUnique({ where: { antibiotic: antibioticTested } });
  const mrlLimit = limit?.limitValue || 100;
  const status = parseFloat(residueValue) > mrlLimit ? 'EXCEEDED' : 'SAFE';

  const test = await prisma.mrlTest.create({
    data: { animalId: Number(animalId), sampleType, antibioticTested, residueValue: parseFloat(residueValue), mrlLimit, status },
  });

  if (status === 'EXCEEDED') {
    await prisma.alert.create({
      data: {
        userId: req.user.id,
        type: 'MRL_EXCEEDED',
        message: `MRL exceeded for ${antibioticTested} on animal #${animalId}. Value: ${residueValue} µg/kg (Limit: ${mrlLimit} µg/kg)`,
      },
    });
  }

  res.status(201).json(test);
};

const getMrlLimits = async (req, res) => {
  const limits = await prisma.mrlLimit.findMany();
  res.json(limits);
};

module.exports = { getMrlTests, createMrlTest, getMrlLimits };
