const express = require('express');
const { getSubjects, getSubject, createSubject, updateSubject, deleteSubject } = require('../controllers/subjects');
const router = express.Router();
const advancedResults = require('../middleware/advancedResults');
const advancedResultsById = require('../middleware/advancedResultsById');
const SUBJECT = require('../models/Subjects');

const { protect, authorize } = require('../middleware/auth');

router.route('/').get(advancedResults(SUBJECT), protect, authorize('facilitator', 'admin', 'student'), getSubjects).post(protect, authorize('admin'), createSubject);
router.route('/:id').get(advancedResultsById(SUBJECT), protect, authorize('facilitator', 'admin', 'student'), getSubject).put(protect, authorize('facilitator', 'admin'), updateSubject).delete(protect, authorize('admin'), deleteSubject);

module.exports = router;