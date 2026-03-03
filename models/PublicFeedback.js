const mongoose = require('mongoose');

const publicFeedbackSchema = new mongoose.Schema({
    galleryId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Gallery',
        required: true
    },
    target: {
        type: String,
        enum: ['photographer', 'studio'],
        default: 'photographer'
    },
    clientName: {
        type: String,
        default: ''
    },
    message: {
        type: String,
        required: true
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('PublicFeedback', publicFeedbackSchema);
