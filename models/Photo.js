const mongoose = require('mongoose');

const photoSchema = new mongoose.Schema({
    galleryId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Gallery',
        required: true
    },
    photographer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    url: {
        type: String, // Public URL от Cloudinary
        required: true
    },
    publicId: {
        type: String, // ID в Cloudinary (нужен для удаления)
        required: true
    },
    size: {
        type: Number, // Размер файла в байтах
    },
    format: {
        type: String, // Формат (jpg, png)
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

module.exports = mongoose.model('Photo', photoSchema);
