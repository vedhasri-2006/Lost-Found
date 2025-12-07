const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    type: { type: String, enum: ['MATCH_FOUND', 'SYSTEM'], required: true },
    message: String,
    itemId: { type: mongoose.Schema.Types.ObjectId, ref: 'Item' },
    read: { type: Boolean, default: false },
}, { timestamps: true });

module.exports = mongoose.model('Notification', notificationSchema);









