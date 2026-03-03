const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const multer = require('multer');

// Настраиваем доступ к облаку
cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Настраиваем куда и как сохранять файлы
const storage = new CloudinaryStorage({
    cloudinary: cloudinary,
    params: {
        folder: 'photo_galleries', // Папка внутри твоего Cloudinary
        allowedFormats: ['jpg', 'png', 'jpeg', 'heic'],
        // Можно сразу сжимать фотки:
        // transformation: [{ width: 1920, height: 1080, crop: 'limit' }]
    },
});

const upload = multer({ storage: storage });

module.exports = { cloudinary, upload };
