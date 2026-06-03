const { PrismaClient } = require('@prisma/client');
const QRCode = require('qrcode');

const prisma = new PrismaClient();

const getAnimals = async (req, res) => {
  const where = req.user.role === 'FARMER' ? { farmerId: req.user.id } : {};
  const animals = await prisma.animal.findMany({ where, include: { treatments: true, mrlTests: true } });
  res.json(animals);
};

const getAnimal = async (req, res) => {
  const animal = await prisma.animal.findUnique({
    where: { id: Number(req.params.id) },
    include: { treatments: true, mrlTests: true },
  });
  if (!animal) return res.status(404).json({ message: 'Not found' });
  res.json(animal);
};

const createAnimal = async (req, res) => {
  const { tagId, breed, age, weight, gender, healthStatus, vaccinationHistory } = req.body;
  const qrCode = await QRCode.toDataURL(tagId);
  const animal = await prisma.animal.create({
    data: { tagId, breed, age: parseFloat(age), weight: parseFloat(weight), gender, healthStatus, vaccinationHistory, qrCode, farmerId: req.user.id },
  });
  res.status(201).json(animal);
};

const updateAnimal = async (req, res) => {
  const { breed, age, weight, gender, healthStatus, vaccinationHistory } = req.body;
  const animal = await prisma.animal.update({
    where: { id: Number(req.params.id) },
    data: { breed, age: parseFloat(age), weight: parseFloat(weight), gender, healthStatus, vaccinationHistory },
  });
  res.json(animal);
};

const deleteAnimal = async (req, res) => {
  await prisma.animal.delete({ where: { id: Number(req.params.id) } });
  res.json({ message: 'Deleted' });
};

module.exports = { getAnimals, getAnimal, createAnimal, updateAnimal, deleteAnimal };
