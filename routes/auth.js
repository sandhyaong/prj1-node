const express = require('express');
const { register, login, currentUser, forgotpassword, resetPassword, updateDetails, updatePassword } = require('../controllers/auth');

const router = express.Router();
const { protect } = require('../middleware/auth');

router.post('/register', register);
router.post('/login', login);
router.get('/currentUser', protect, currentUser);
router.put('/updatedetails', protect, updateDetails);
router.put('/updatepassword', protect, updatePassword);
router.post('/forgotpassword', forgotpassword);
router.put('/resetPassword/:resettoken', resetPassword);

module.exports = router;