const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const HealthRecord = require('../models/HealthRecord');
const Animal = require('../models/Animal');
const mongoose = require('mongoose');

// @route   POST /api/healthrecords
// @desc    Create a new health record
// @access  Private
router.post('/', auth, async (req, res) => {
  const { animal, date, observationType, description, symptoms, diagnosis, treatment, medication, parameters, recordedBy } = req.body;

  try {
    // Verify animal exists and belongs to user
    const existingAnimal = await Animal.findOne({ _id: animal, user: req.user.id });
    if (!existingAnimal) {
      return res.status(404).json({ msg: 'Animal not found or does not belong to user' });
    }

    const newRecord = new HealthRecord({
      animal,
      user: req.user.id,
      date,
      observationType,
      description,
      symptoms,
      diagnosis,
      treatment,
      medication,
      parameters,
      recordedBy,
    });

    const record = await newRecord.save();
    res.json(record);
  } catch (err) {
    console.error(err.message);
    res.status(400).json({ msg: err.message });
  }
});

// @route   GET /api/healthrecords/:animalId
// @desc    Get all health records for a specific animal
// @access  Private
router.get('/:animalId', auth, async (req, res) => {
  try {
    // Verify animal exists and belongs to user
    const existingAnimal = await Animal.findOne({ _id: req.params.animalId, user: req.user.id });
    if (!existingAnimal) {
      return res.status(404).json({ msg: 'Animal not found or does not belong to user' });
    }

    const records = await HealthRecord.find({ animal: req.params.animalId, user: req.user.id }).sort({ date: -1 });
    res.json(records);
  } catch (err) {
    console.error(err.message);
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ msg: 'Invalid Animal ID' });
    }
    res.status(500).send('Server Error');
  }
});

// @route   GET /api/healthrecords/:animalId/:recordId
// @desc    Get a single health record for a specific animal
// @access  Private
router.get('/:animalId/:recordId', auth, async (req, res) => {
  try {
    // Verify animal exists and belongs to user
    const existingAnimal = await Animal.findOne({ _id: req.params.animalId, user: req.user.id });
    if (!existingAnimal) {
      return res.status(404).json({ msg: 'Animal not found or does not belong to user' });
    }

    const record = await HealthRecord.findOne({ _id: req.params.recordId, animal: req.params.animalId, user: req.user.id });

    if (!record) {
      return res.status(404).json({ msg: 'Health record not found' });
    }

    res.json(record);
  } catch (err) {
    console.error(err.message);
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ msg: 'Invalid Record ID or Animal ID' });
    }
    res.status(500).send('Server Error');
  }
});

// @route   PUT /api/healthrecords/:animalId/:recordId
// @desc    Update a health record for a specific animal
// @access  Private
router.put('/:animalId/:recordId', auth, async (req, res) => {
  const { date, observationType, description, symptoms, diagnosis, treatment, medication, parameters, recordedBy } = req.body;

  const recordFields = {};
  if (date) recordFields.date = date;
  if (observationType) recordFields.observationType = observationType;
  if (description) recordFields.description = description;
  if (symptoms) recordFields.symptoms = symptoms;
  if (diagnosis) recordFields.diagnosis = diagnosis;
  if (treatment) recordFields.treatment = treatment;
  if (medication) recordFields.medication = medication;
  if (parameters) recordFields.parameters = parameters;
  if (recordedBy) recordFields.recordedBy = recordedBy;

  try {
    // Verify animal exists and belongs to user
    const existingAnimal = await Animal.findOne({ _id: req.params.animalId, user: req.user.id });
    if (!existingAnimal) {
      return res.status(404).json({ msg: 'Animal not found or does not belong to user' });
    }

    let record = await HealthRecord.findOne({ _id: req.params.recordId, animal: req.params.animalId, user: req.user.id });

    if (!record) {
      return res.status(404).json({ msg: 'Health record not found' });
    }

    record = await HealthRecord.findOneAndUpdate(
      { _id: req.params.recordId, animal: req.params.animalId, user: req.user.id },
      { $set: recordFields },
      { new: true }
    );

    res.json(record);
  } catch (err) {
    console.error(err.message);
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ msg: 'Invalid Record ID or Animal ID' });
    }
    res.status(500).send('Server Error');
  }
});

// @route   DELETE /api/healthrecords/:animalId/:recordId
// @desc    Delete a health record for a specific animal
// @access  Private
router.delete('/:animalId/:recordId', auth, async (req, res) => {
  try {
    // Verify animal exists and belongs to user
    const existingAnimal = await Animal.findOne({ _id: req.params.animalId, user: req.user.id });
    if (!existingAnimal) {
      return res.status(404).json({ msg: 'Animal not found or does not belong to user' });
    }

    const record = await HealthRecord.findOne({ _id: req.params.recordId, animal: req.params.animalId, user: req.user.id });

    if (!record) {
      return res.status(404).json({ msg: 'Health record not found' });
    }

    await record.deleteOne();

    res.json({ msg: 'Health record removed' });
  } catch (err) {
    console.error(err.message);
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ msg: 'Invalid Record ID or Animal ID' });
    }
    res.status(500).send('Server Error');
  }
});

module.exports = router;
