const Gallery = require('../models/Gallery');
const Photo = require('../models/Photo');
const PublicFavorite = require('../models/PublicFavorite');
const PublicFeedback = require('../models/PublicFeedback');
const { cloudinary } = require('../config/cloudinary');

// --- Работа с галереями (Папками) ---

// Создать новую папку (галерею)
exports.createGallery = async (req, res) => {
    try {
        const { title, description, client, orderId } = req.body;

        const gallery = new Gallery({
            title,
            description,
            photographer: req.user.id, // ID берем из токена авторизации
            client: client || null,
            orderId: orderId || null
        });

        await gallery.save();
        res.status(201).json({ success: true, data: gallery });
    } catch (error) {
        console.error('Ошибка создания галереи:', error);
        res.status(500).json({ message: 'Внутренняя ошибка сервера' });
    }
};

// Получить список альбомов/папок
exports.getGalleries = async (req, res) => {
    try {
        // В зависимости от роли отдаем разные папки.
        // Если ты фотограф - показываем твои папки
        const galleries = await Gallery.find({ photographer: req.user.id }).sort('-createdAt');
        res.status(200).json({ success: true, data: galleries });
    } catch (error) {
        console.error('Ошибка получения галерей:', error);
        res.status(500).json({ message: 'Внутренняя ошибка сервера' });
    }
};

// Обновить папку (настройки дизайна и прочее)
exports.updateGallery = async (req, res) => {
    try {
        const { galleryId } = req.params;
        const {
            title,
            description,
            coverStyleDesktop,
            coverStyleMobile,
            photoSpacing,
            typography,
            colorScheme,
            titleSize,
            desktopLayout,
            mobileLayout,
            menuIconsStyle
        } = req.body;

        const gallery = await Gallery.findById(galleryId);

        if (!gallery) {
            return res.status(404).json({ message: 'Галерея не найдена' });
        }

        // Безопасность: только владелец может обновлять
        if (gallery.photographer.toString() !== req.user.id) {
            return res.status(403).json({ message: 'Нет доступа к этой галерее' });
        }

        if (title !== undefined) gallery.title = title;
        if (description !== undefined) gallery.description = description;
        if (coverStyleDesktop !== undefined) gallery.coverStyleDesktop = coverStyleDesktop;
        if (coverStyleMobile !== undefined) gallery.coverStyleMobile = coverStyleMobile;
        if (photoSpacing !== undefined) gallery.photoSpacing = photoSpacing;
        if (typography !== undefined) gallery.typography = typography;
        if (colorScheme !== undefined) gallery.colorScheme = colorScheme;
        if (titleSize !== undefined) gallery.titleSize = titleSize;
        if (desktopLayout !== undefined) gallery.desktopLayout = desktopLayout;
        if (mobileLayout !== undefined) gallery.mobileLayout = mobileLayout;
        if (menuIconsStyle !== undefined) gallery.menuIconsStyle = menuIconsStyle;

        await gallery.save();

        res.status(200).json({ success: true, data: gallery });
    } catch (error) {
        console.error('Ошибка обновления галереи:', error);
        res.status(500).json({ message: 'Внутренняя ошибка сервера' });
    }
};

exports.deleteGallery = async (req, res) => {
    try {
        const { galleryId } = req.params;
        const gallery = await Gallery.findById(galleryId);

        if (!gallery) {
            return res.status(404).json({ message: 'Галерея не найдена' });
        }

        if (gallery.photographer.toString() !== req.user.id) {
            return res.status(403).json({ message: 'Нет доступа к этой галерее' });
        }

        const photos = await Photo.find({ galleryId: gallery._id });
        for (const photo of photos) {
            try {
                await cloudinary.uploader.destroy(photo.publicId);
            } catch (e) {
                console.warn('Cloudinary delete warning:', e.message);
            }
        }

        await Photo.deleteMany({ galleryId: gallery._id });
        await PublicFavorite.deleteMany({ galleryId: gallery._id });
        await PublicFeedback.deleteMany({ galleryId: gallery._id });
        await gallery.deleteOne();

        res.status(200).json({ success: true, message: 'Галерея удалена' });
    } catch (error) {
        console.error('Ошибка удаления галереи:', error);
        res.status(500).json({ message: 'Внутренняя ошибка сервера' });
    }
};

// --- Работа с фотографиями ---

// Пакетная загрузка фотографий в папку
exports.uploadPhotos = async (req, res) => {
    try {
        const { galleryId } = req.params; // В какую папку грузим
        const gallery = await Gallery.findById(galleryId);

        if (!gallery) {
            return res.status(404).json({ message: 'Галерея не найдена' });
        }

        // Безопасность: только владелец этой папки может в нее грузить
        if (gallery.photographer.toString() !== req.user.id) {
            return res.status(403).json({ message: 'Нет доступа к этой галерее' });
        }

        if (!req.files || req.files.length === 0) {
            return res.status(400).json({ message: 'Не выбраны файлы для загрузки' });
        }

        const savedPhotos = [];

        for (const file of req.files) {
            // file.path содержит URL картинки, лежащей в Cloudinary
            // file.filename содержит ее внутренний ID (нужен для удаления оттуда)
            const newPhoto = new Photo({
                galleryId: gallery._id,
                photographer: req.user.id,
                url: file.path,
                publicId: file.filename,
                size: file.size,
                format: file.mimetype.split('/')[1]
            });
            await newPhoto.save();
            savedPhotos.push(newPhoto);

            // Если у папки еще нет обложки - ставим первую загруженную фотку
            if (!gallery.coverPhoto) {
                gallery.coverPhoto = file.path;
                await gallery.save();
            }
        }

        res.status(200).json({ success: true, count: savedPhotos.length, data: savedPhotos });
    } catch (error) {
        console.error('Ошибка добавления фото:', error);
        res.status(500).json({ message: 'Ошибка при загрузке фото' });
    }
};

// Получить все фотографии внутри одной папки
exports.getGalleryPhotos = async (req, res) => {
    try {
        const { galleryId } = req.params;
        const photos = await Photo.find({ galleryId: galleryId }).sort('-createdAt');
        res.status(200).json({ success: true, count: photos.length, data: photos });
    } catch (error) {
        console.error('Ошибка получения фото:', error);
        res.status(500).json({ message: 'Внутренняя ошибка сервера' });
    }
};

exports.deletePhoto = async (req, res) => {
    try {
        const { photoId } = req.params;
        const photo = await Photo.findById(photoId);

        if (!photo) {
            return res.status(404).json({ message: 'Фото не найдено' });
        }

        if (photo.photographer.toString() !== req.user.id) {
            return res.status(403).json({ message: 'Нет прав на удаление этого фото' });
        }

        // 1. Сначала удаляем картинку из облака Cloudinary
        await cloudinary.uploader.destroy(photo.publicId);

        // 2. Затем удаляем запись из нашей БД
        await photo.deleteOne();

        res.status(200).json({ success: true, message: 'Фотография успешно удалена' });
    } catch (error) {
        console.error('Ошибка удаления фото:', error);
        res.status(500).json({ message: 'Ошибка при удалении фото' });
    }
}

// Получить публичную галерею (для клиента по ссылке)
exports.getPublicGallery = async (req, res) => {
    try {
        const { galleryId } = req.params;
        const gallery = await Gallery.findById(galleryId);

        if (!gallery) {
            return res.status(404).json({ message: 'Галерея не найдена' });
        }

        const photos = await Photo.find({ galleryId: galleryId }).sort('-createdAt');

        res.status(200).json({
            success: true,
            gallery: gallery,
            photos: photos
        });
    } catch (error) {
        console.error('Ошибка получения публичной галереи:', error);
        res.status(500).json({ message: 'Внутренняя ошибка сервера' });
    }
};

exports.getPublicFavorites = async (req, res) => {
    try {
        const { galleryId } = req.params;
        const { clientToken } = req.query;

        if (!clientToken) {
            return res.status(400).json({ message: 'clientToken обязателен' });
        }

        const favorites = await PublicFavorite.find({ galleryId, clientToken }).select('photoId');
        res.status(200).json({
            success: true,
            favoritePhotoIds: favorites.map((fav) => fav.photoId.toString())
        });
    } catch (error) {
        console.error('Ошибка получения избранного:', error);
        res.status(500).json({ message: 'Внутренняя ошибка сервера' });
    }
};

exports.togglePublicFavorite = async (req, res) => {
    try {
        const { galleryId } = req.params;
        const { clientToken, photoId } = req.body;

        if (!clientToken || !photoId) {
            return res.status(400).json({ message: 'clientToken и photoId обязательны' });
        }

        const photo = await Photo.findOne({ _id: photoId, galleryId });
        if (!photo) {
            return res.status(404).json({ message: 'Фото не найдено в этой галерее' });
        }

        const existing = await PublicFavorite.findOne({ galleryId, photoId, clientToken });
        if (existing) {
            await existing.deleteOne();
            return res.status(200).json({ success: true, isFavorite: false });
        }

        await PublicFavorite.create({ galleryId, photoId, clientToken });
        return res.status(200).json({ success: true, isFavorite: true });
    } catch (error) {
        console.error('Ошибка переключения избранного:', error);
        res.status(500).json({ message: 'Внутренняя ошибка сервера' });
    }
};

exports.createPublicFeedback = async (req, res) => {
    try {
        const { galleryId } = req.params;
        const { target = 'photographer', clientName = '', message } = req.body;

        if (!message || !message.trim()) {
            return res.status(400).json({ message: 'Текст отзыва обязателен' });
        }

        const gallery = await Gallery.findById(galleryId);
        if (!gallery) {
            return res.status(404).json({ message: 'Галерея не найдена' });
        }

        await PublicFeedback.create({
            galleryId,
            target,
            clientName: String(clientName).trim(),
            message: String(message).trim()
        });

        res.status(201).json({ success: true, message: 'Отзыв отправлен' });
    } catch (error) {
        console.error('Ошибка отправки отзыва:', error);
        res.status(500).json({ message: 'Внутренняя ошибка сервера' });
    }
};

exports.getPhotographerPublicFeedback = async (req, res) => {
    try {
        const galleries = await Gallery.find({ photographer: req.user.id }).select('_id title').lean();
        const galleryMap = new Map(galleries.map((g) => [g._id.toString(), g.title]));
        const galleryIds = galleries.map((g) => g._id);

        if (galleryIds.length === 0) {
            return res.status(200).json({ success: true, data: [] });
        }

        const feedbacks = await PublicFeedback.find({
            galleryId: { $in: galleryIds },
            target: 'photographer'
        })
            .sort('-createdAt')
            .lean();

        const data = feedbacks.map((f) => ({
            ...f,
            galleryTitle: galleryMap.get(f.galleryId.toString()) || 'Без названия'
        }));

        res.status(200).json({ success: true, data });
    } catch (error) {
        console.error('Ошибка получения отзывов для фотографа:', error);
        res.status(500).json({ message: 'Внутренняя ошибка сервера' });
    }
};

exports.getAdminPublicFeedback = async (req, res) => {
    try {
        const feedbacks = await PublicFeedback.find({ target: 'studio' })
            .sort('-createdAt')
            .lean();

        const galleryIds = [...new Set(feedbacks.map((f) => f.galleryId.toString()))];
        const galleries = await Gallery.find({ _id: { $in: galleryIds } })
            .select('_id title photographer')
            .populate('photographer', 'fullName email')
            .lean();

        const galleryMap = new Map(galleries.map((g) => [g._id.toString(), g]));

        const data = feedbacks.map((f) => {
            const gallery = galleryMap.get(f.galleryId.toString());
            return {
                ...f,
                galleryTitle: gallery?.title || 'Без названия',
                photographerId: gallery?.photographer?._id || null,
                photographerName: gallery?.photographer?.fullName || 'Неизвестно',
                photographerEmail: gallery?.photographer?.email || ''
            };
        });

        res.status(200).json({ success: true, data });
    } catch (error) {
        console.error('Ошибка получения отзывов для админа:', error);
        res.status(500).json({ message: 'Внутренняя ошибка сервера' });
    }
};
