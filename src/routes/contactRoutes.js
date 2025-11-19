const express = require('express');
const router = express.Router();
const {
    createContact,
    getContacts,
    getContact,
    updateContact,
    deleteContact,
    searchContacts,
    exportContacts
} = require('../controllers/contactController');
const { protect } = require('../middlewares/auth');

router.use(protect);

router.route('/')
    .get(getContacts)
    .post(createContact);

router.get('/search', searchContacts);
router.get('/export', exportContacts);

router.route('/:id')
    .get(getContact)
    .put(updateContact)
    .delete(deleteContact);    

module.exports = router;    