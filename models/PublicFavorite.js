const mongoose = require('mongoose');

const publicFavoriteSchema = new mongoose.Schema({
    galleryId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Gallery',
        required: true
    },
    photoId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Photo',
        required: true
    },
    clientToken: {
        type: String,
        required: true
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

publicFavoriteSchema.index({ galleryId: 1, photoId: 1, clientToken: 1 }, { unique: true });

module.exports = mongoose.model('PublicFavorite', publicFavoriteSchema);
