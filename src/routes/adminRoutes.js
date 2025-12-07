const express = require('express');
const router = express.Router();
const { getDashboardData, getallUsers, getUserDetails,createUser, updateUser,suspendUser, activateUser,deleteUser, getUserActivity } = require('../controllers/adminController');
const { protect, authorize } = require('../middlewares/auth');

router.use(protect);
router.use(authorize('admin'));

router.get('/dashboard', getDashboardData);
router.get('/allUsers', getallUsers);
router.get('/usersDetails/:id', getUserDetails);
router.post('/createUser', createUser);
router.put('/updateUser/:id', updateUser);
router.post('/suspendUser/:id', suspendUser);
router.post('/activateUser/:id', activateUser);
router.delete('/deleteUser/:id', deleteUser);
router.get('/userActivity/:id', getUserActivity);

module.exports = router;