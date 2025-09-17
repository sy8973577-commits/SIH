const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Vaccination = require('../models/Vaccination');

// @route   GET /api/vaccinations
// @desc    Get all vaccination records
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const vaccinations = await Vaccination.find().sort({ date: -1 });
    res.json(vaccinations);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   POST /api/vaccinations
// @desc    Add a new vaccination record
// @access  Private
router.post('/', auth, async (req, res) => {
  const { animalId, vaccineType, date, notes } = req.body;

  try {
    const newVaccination = new Vaccination({
      animalId,
      vaccineType,
      date,
      notes,
    });

    const vaccination = await newVaccination.save();
    res.json(vaccination);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

module.exports = (io) => {
  // @route   GET /api/vaccinations
  // @desc    Get all vaccination records
  // @access  Private
  router.get('/', auth, async (req, res) => {
    try {
      const vaccinations = await Vaccination.find().sort({ date: -1 });
      res.json(vaccinations);
    } catch (err) {
      console.error(err.message);
      res.status(500).send('Server Error');
    }
  });

  // @route   POST /api/vaccinations
  // @desc    Add a new vaccination record
  // @access  Private
  router.post('/', auth, async (req, res) => {
    const { animalId, vaccineType, date, notes } = req.body;

    try {
      const newVaccination = new Vaccination({
        animalId,
        vaccineType,
        date,
        notes,
      });

      const vaccination = await newVaccination.save();
      io.emit('logbook_updated'); // Emit event after new vaccination
      res.json(vaccination);
    } catch (err) {
      console.error(err.message);
      res.status(500).send('Server Error');
    }
  });

  return router;
};

// @route   PUT /api/vaccinations/:id
// @desc    Update a vaccination record
// @access  Private
router.put('/:id', auth, async (req, res) => {
  const { animalId, vaccineType, date, notes } = req.body;

  const vaccinationFields = { animalId, vaccineType, date, notes };

  try {
    let vaccination = await Vaccination.findById(req.params.id);

    if (!vaccination) {
      return res.status(404).json({ msg: 'Vaccination record not found' });
    }

    vaccination = await Vaccination.findByIdAndUpdate(
      req.params.id,
      { $set: vaccinationFields },
      { new: true }
    );

    io.emit('logbook_updated');
    res.json(vaccination);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   DELETE /api/vaccinations/:id
// @desc    Delete a vaccination record
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    const vaccination = await Vaccination.findById(req.params.id);

    if (!vaccination) {
      return res.status(404).json({ msg: 'Vaccination record not found' });
    }

    await vaccination.deleteOne();

    io.emit('logbook_updated');
    res.json({ msg: 'Vaccination record removed' });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});
