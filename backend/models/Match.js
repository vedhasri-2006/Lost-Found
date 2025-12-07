const mongoose = require('mongoose');

const matchSchema = new mongoose.Schema({
    lostItemId: { type: mongoose.Schema.Types.ObjectId, ref: 'Item', required: true },
    foundItemId: { type: mongoose.Schema.Types.ObjectId, ref: 'Item', required: true },
    textScore: Number,
    imageScore: Number,
    finalScore: Number,
    status: { type: String, enum: ['PENDING', 'CONFIRMED'], default: 'PENDING' },
    confirmedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

module.exports = mongoose.model('Match', matchSchema);









