const express = require('express');
const router = express.Router();
const { importContacts, downloadTemplate} = require('../controllers/importController');
const { protect } = require('../middlewares/auth');
const upload = require('../middlewares/upload');

//Download csv template
router.get('/template', downloadTemplate);

//Import contacts from csv
router.post('/csv', protect, upload.single('file'), importContacts); //upload.single('file') - middleware to handle single file upload with field name 'file'

module.exports = router;