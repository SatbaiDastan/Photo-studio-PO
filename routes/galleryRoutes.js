const express = require('express');
const router = express.Router();
const galleryController = require('../controllers/galleryController');
const protect = require('../middleware/authMiddleware');
const authorize = require('../middleware/roleMiddleware');
const { upload } = require('../config/cloudinary');

router.get('/', protect, galleryController.getGalleries);
router.post('/', protect, galleryController.createGallery);
router.put('/:galleryId', protect, galleryController.updateGallery);
router.delete('/:galleryId', protect, galleryController.deleteGallery);

router.get('/:galleryId/photos', protect, galleryController.getGalleryPhotos);
router.post('/:galleryId/photos', protect, upload.array('photos', 50), galleryController.uploadPhotos);
router.delete('/photos/:photoId', protect, galleryController.deletePhoto);

router.get('/public/:galleryId', galleryController.getPublicGallery);
router.get('/public/:galleryId/favorites', galleryController.getPublicFavorites);
router.post('/public/:galleryId/favorites', galleryController.togglePublicFavorite);
router.post('/public/:galleryId/feedback', galleryController.createPublicFeedback);

router.get('/feedback/photographer', protect, authorize('photographer'), galleryController.getPhotographerPublicFeedback);
router.get('/feedback/admin', protect, authorize('admin'), galleryController.getAdminPublicFeedback);

module.exports = router;
