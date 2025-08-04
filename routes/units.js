const express = require('express');
const { getUnits, getUnit, createUnit, updateUnit, deleteUnit, getSearchUnits } = require('../controllers/units');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const advancedResults = require('../middleware/advancedResults');
const UNIT = require('../models/Units');

router.route('/').get(protect, authorize('facilitator', 'admin', 'student'), getUnits).post(protect, authorize('admin'), createUnit);
router.route('/search').get(advancedResults(UNIT), protect, authorize('admin'), getSearchUnits);
router.route('/:id').get(protect, authorize('facilitator', 'admin', 'student'), getUnit).put(protect, authorize('facilitator', 'admin'), updateUnit).delete(protect, authorize('admin'), deleteUnit);

module.exports = router;