
const express = require('express');
const router = express.Router();
const LogEntry = require('../models/LogEntry');

module.exports = (io) => {
  // @route   GET /api/logbook
  // @desc    Get all log entries
  // @access  Private
  router.get('/', async (req, res) => {
    try {
      const logs = await LogEntry.find().sort({ date: -1 });
      res.json(logs);
    } catch (err) {
      console.error(err.message);
      res.status(500).send('Server Error');
    }
  });

  // @route   POST /api/logbook
  // @desc    Create a new log entry
  // @access  Private
  router.post('/', async (req, res) => {
    const { date, category, description } = req.body;

    try {
      const newLog = new LogEntry({
        date,
        category,
        description,
      });

      const log = await newLog.save();
      io.emit('logbook_updated');
      res.json(log);
    } catch (err) {
      console.error(err.message);
      res.status(500).send('Server Error');
    }
  });

  // @route   GET /api/logbook/:id
  // @desc    Get a single log entry
  // @access  Private
  router.get('/:id', async (req, res) => {
    try {
      const log = await LogEntry.findById(req.params.id);

      if (!log) {
        return res.status(404).json({ msg: 'Log not found' });
      }

      res.json(log);
    } catch (err) {
      console.error(err.message);
      if (err.kind === 'ObjectId') {
        return res.status(404).json({ msg: 'Log not found' });
      }
      res.status(500).send('Server Error');
    }
  });

  // @route   PUT /api/logbook/:id
  // @desc    Update a log entry
  // @access  Private
  router.put('/:id', async (req, res) => {
    const { date, category, description } = req.body;

    const logFields = { date, category, description };

    try {
      let log = await LogEntry.findById(req.params.id);

      if (!log) {
        return res.status(404).json({ msg: 'Log not found' });
      }

      log = await LogEntry.findByIdAndUpdate(
        req.params.id,
        { $set: logFields },
        { new: true }
      );

      io.emit('logbook_updated');
      res.json(log);
    } catch (err) {
      console.error(err.message);
      res.status(500).send('Server Error');
    }
  });

  // @route   DELETE /api/logbook/:id
  // @desc    Delete a log entry
  // @access  Private
  router.delete('/:id', async (req, res) => {
    try {
      const log = await LogEntry.findById(req.params.id);

      if (!log) {
        return res.status(404).json({ msg: 'Log not found' });
      }

      await log.deleteOne(); // Changed from log.remove()

      io.emit('logbook_updated');
      res.json({ msg: 'Log removed' });
    } catch (err) {
      console.error(err.message);
      if (err.kind === 'ObjectId') {
        return res.status(404).json({ msg: 'Log not found' });
      }
      res.status(400).json({ msg: err.message }); // Changed to 400 and send err.message
    }
  });

  return router;
};
