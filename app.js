const express = require('express');
const multer = require('multer');
const mongoose = require('mongoose');
const path = require('path');
const fs = require('fs');
const cors = require('cors'); // Додаємо для уникнення проблем з доступом

const app = express();
const PORT = process.env.PORT || 3000;

// 1. Створення папки для файлів (ОБОВ'ЯЗКОВО)
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

const mongoURI = process.env.MONGODB_URI || 'mongodb://admin:wgyTJVML24iyRolu@ac-sw1p3jr-shard-00-00.rxmyq2p.mongodb.net:27017,ac-sw1p3jr-shard-00-01.rxmyq2p.mongodb.net:27017,ac-sw1p3jr-shard-00-02.rxmyq2p.mongodb.net:27017/?ssl=true&replicaSet=atlas-10rylw-shard-0&authSource=admin&retryWrites=true&w=majority';


    mongoose.connect(mongoURI, {
    serverSelectionTimeoutMS: 5000,
    connectTimeoutMS: 10000
})
.then(() => console.log('✅ База підключена успішно!'))
.catch(err => {
    console.error('❌ Помилка бази:', err.message);
    console.log('Порада: Спробуйте увімкнути мобільний інтернет (Hotspot) на комп’ютері.');
});;

// 3. Налаштування збереження файлів
const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploadDir),
    filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname)
});
const upload = multer({ storage });

// 4. Модель даних
const File = mongoose.model('File', new mongoose.Schema({
    name: String,
    path: String,
    pincode: { type: String, unique: true },
    date: { type: Date, default: Date.now }
}));

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// 5. Унікальний 6-значний PIN
async function generatePin() {
    let pin;
    let isUnique = false;
    while (!isUnique) {
        pin = Math.floor(100000 + Math.random() * 900000).toString();
        const exists = await File.findOne({ pincode: pin });
        if (!exists) isUnique = true;
    }
    return pin;
}

/* --- РОУТИ --- */

// Завантаження
app.post('/upload', upload.single('file'), async (req, res) => {
    try {
        if (!req.file) return res.status(400).json({ error: 'Файл не обрано' });
        
        const pincode = await generatePin();
        const newFile = new File({
            name: req.file.originalname,
            path: req.file.path,
            pincode: pincode
        });
        await newFile.save();
        res.json({ pincode });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Помилка на сервері' });
    }
});

// Скачування
app.get('/download/:pincode', async (req, res) => {
    try {
        const file = await File.findOne({ pincode: req.params.pincode });
        if (!file) return res.status(404).send('Файл не знайдено');
        res.download(file.path, file.name);
    } catch (err) {
        res.status(500).send('Помилка сервера');
    }
});

// Статистика
app.get('/api/stats', async (req, res) => {
    const count = await File.countDocuments();
    res.json({ count });
});


// Додай це, щоб головна сторінка відкривалася автоматично
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});


app.listen(PORT, () => console.log(`🚀 Сервер: http://localhost:${PORT}`));