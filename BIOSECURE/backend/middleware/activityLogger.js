const ActivityLog = require('../models/ActivityLog');

let ioInstance; // To store the Socket.IO instance

const setIo = (io) => {
  ioInstance = io;
};

const logActivity = async (userId, activityType, description, relatedEntityId = null, relatedEntityType = null) => {
  try {
    const newActivity = new ActivityLog({
      userId,
      activityType,
      description,
      relatedEntityId,
      relatedEntityType
    });
    const savedActivity = await newActivity.save();
    console.log(`Activity Logged: ${activityType} - ${description}`);

    // Emit activity to all connected clients via Socket.IO
    if (ioInstance) {
      // You might want to populate the savedActivity before emitting
      // For simplicity, we'll emit the raw savedActivity for now
      ioInstance.emit('newActivity', savedActivity);
      console.log('Emitted newActivity via Socket.IO');
    }

  } catch (err) {
    console.error('Error logging activity:', err.message);
  }
};

module.exports = { logActivity, setIo };