const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Animal = require('../models/Animal');
const mongoose = require('mongoose');

// @route   POST /api/animals
// @desc    Create a new animal
// @access  Private
router.post('/', auth, async (req, res) => {
  const { animalId, type, status, dateOfBirth, dateOfPurchase, gender, breed } = req.body; // Removed dateOfDeath

  try {
    // Check if animalId already exists for this user
    let animal = await Animal.findOne({ user: req.user.id, animalId });
    if (animal) {
      return res.status(400).json({ msg: 'Animal with this ID already exists for this user' });
    }

    animal = new Animal({
      user: req.user.id,
      animalId,
      type,
      status,
      dateOfBirth,
      dateOfPurchase,
      gender,
      breed,
    });

    await animal.save();
    res.json(animal);
  } catch (err) {
    console.error(err.message);
    res.status(400).json({ msg: err.message });
  }
});

// @route   GET /api/animals
// @desc    Get all animals for the logged-in user
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const animals = await Animal.find({ user: req.user.id }).sort({ createdAt: -1 });
    res.json(animals);
  } catch (err) {
    console.error(err.message);
    res.status(400).json({ msg: err.message });
  }
});

// @route   GET /api/animals/:id
// @desc    Get a single animal by ID
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const animal = await Animal.findOne({ user: req.user.id, _id: req.params.id });

    if (!animal) {
      return res.status(404).json({ msg: 'Animal not found' });
    }

    res.json(animal);
  } catch (err) {
    console.error(err.message);
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ msg: 'Animal not found' });
    }
    res.status(500).send('Server Error');
  }
});

// @route   PUT /api/animals/:id
// @desc    Update an animal by ID
// @access  Private
router.put('/:id', auth, async (req, res) => {
  const { animalId, type, status, dateOfBirth, dateOfPurchase, gender, breed } = req.body; // Removed dateOfDeath

  // Build animal object
  const animalFields = {};
  if (animalId) animalFields.animalId = animalId;
  if (type) animalFields.type = type;
  if (status) animalFields.status = status;
  if (dateOfBirth) animalFields.dateOfBirth = dateOfBirth;
  if (dateOfPurchase) animalFields.dateOfPurchase = dateOfPurchase;
  if (gender) animalFields.gender = gender;
  if (breed) animalFields.breed = breed;

  try {
    let animal = await Animal.findOne({ user: req.user.id, _id: req.params.id });

    if (!animal) {
      return res.status(404).json({ msg: 'Animal not found' });
    }

    // Ensure animalId uniqueness if it's being updated
    if (animalId && animalId !== animal.animalId) {
      const existingAnimal = await Animal.findOne({ user: req.user.id, animalId });
      if (existingAnimal) {
        return res.status(400).json({ msg: 'Animal with this ID already exists for this user' });
      }
    }

    animal = await Animal.findOneAndUpdate(
      { user: req.user.id, _id: req.params.id },
      { $set: animalFields },
      { new: true }
    );

    res.json(animal);
  } catch (err) {
    console.error(err.message);
    res.status(400).json({ msg: err.message });
  }
});

// @route   DELETE /api/animals/:id
// @desc    Delete an animal by ID
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    const animal = await Animal.findOne({ user: req.user.id, _id: req.params.id });

    if (!animal) {
      return res.status(404).json({ msg: 'Animal not found' });
    }

    await animal.deleteOne();

    res.json({ msg: 'Animal removed' });
  } catch (err) {
    console.error(err.message);
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ msg: 'Animal not found' });
    }
    res.status(500).send('Server Error');
  }
});

module.exports = router;
