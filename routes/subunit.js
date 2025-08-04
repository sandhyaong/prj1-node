const express = require('express');
const { getSubUnits, getSubUnit, createSubUnit, updateSubUnit, deleteSubUnit, getSearchSubUnits } = require('../controllers/subunit');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const advancedResults = require('../middleware/advancedResults');
const SUBUNIT = require('../models/SubUnit');

router.route('/').get(protect, authorize('facilitator', 'admin', 'student'), getSubUnits).post(protect, authorize('admin'), createSubUnit);
router.route('/search').get(advancedResults(SUBUNIT), protect, authorize('admin'), getSearchSubUnits);
router.route('/:id').get(protect, authorize('facilitator', 'admin', 'student'), getSubUnit).put(protect, authorize('facilitator', 'admin'), updateSubUnit).delete(protect, authorize('admin'), deleteSubUnit);

module.exports = router;