const mongoose = require('mongoose');

const gallerySchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
    },
    description: {
        type: String,
    },
    photographer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    client: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User', // Можно привязать к конкретному клиенту
    },
    orderId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Order', // Можно привязать к заказу
    },
    coverPhoto: {
        type: String, // URL обложки галереи
    },
    coverStyleDesktop: {
        type: String,
        default: 'horizontal' // horizontal, vertical, none
    },
    coverStyleMobile: {
        type: String,
        default: 'horizontal' // horizontal, vertical, none
    },
    photoSpacing: {
        type: String,
        default: 'small' // small, medium, large
    },
    typography: {
        type: String,
        default: 'elegante' // elegante, universal, modern, classic
    },
    colorScheme: {
        type: String,
        default: 'light' // light, dark
    },
    titleSize: {
        type: String,
        default: 'medium' // small, medium, large
    },
    desktopLayout: {
        type: String,
        default: 'rows' // rows, columns
    },
    mobileLayout: {
        type: String,
        default: 'columns' // rows, columns
    },
    menuIconsStyle: {
        type: String,
        default: 'with_labels' // with_labels, no_labels
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

module.exports = mongoose.model('Gallery', gallerySchema);
