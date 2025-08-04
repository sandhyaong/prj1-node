const express = require('express');
const advancedResults = require('../middleware/advancedResults');
const SUBSCRIPTION = require('../models/Subscription');
const router = express.Router({ mergeParams: true });

const { protect, authorize } = require('../middleware/auth');
const { getSubscription, getSubscriptions } = require('../controllers/subscriptions');

const populateRefs = [
    {
        path: 'testId',
        select: 'name subscription price activated archived validity'
    },
    {
        path: 'noteId',
        select: 'subject subscription price activated archived validity'
    },
    {
        path: 'subscribedByUserId'
    }
]

router.route('/').get(advancedResults(SUBSCRIPTION, populateRefs), protect, authorize('facilitator', 'admin', 'student'), getSubscriptions);
router.route('/:id').get(protect, authorize('facilitator', 'admin', 'student'), getSubscription);

module.exports = router;