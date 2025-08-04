const express = require('express');
const { getStudents, getStudent, createStudent, subscribeTest, subscribeNote, startTest, completeTest } = require('../controllers/students');
const advancedResults = require('../middleware/advancedResults');
const advancedResultsById = require('../middleware/advancedResultsById');
const STUDENT = require('../models/Student');
const UNIT = require('../models/Units');
const SUBJECT = require('../models/Subjects');
const router = express.Router({ mergeParams: true });

const { protect, authorize } = require('../middleware/auth');

const subjectUnitPopulate = [{
    path: 'subject',
    model: SUBJECT,
    select: 'name archived '
},
{
    path: 'unit',
    model: UNIT,
    select: 'name archived '
}
]

const populateRefs = [
    {
        path: 'testSubscriptions.test',
        select: 'name subscription price activated archived validity',
        populate: subjectUnitPopulate
    },
    {
        path: 'testSubscriptions.subscription.subscriptionId',
        select: 'amountPaid date subscribedByUserId subscriptionFor testId'
    },
    {
        path: 'noteSubscriptions.note',
        select: 'subject subscription price activated archived validity isPdfAvailableFor',
        populate: subjectUnitPopulate
    },
    {
        path: 'noteSubscriptions.subscription.subscriptionId',
        select: 'amountPaid date subscribedByUserId subscriptionFor noteId'
    },
    {
        path: 'account'
    },
    {
        path: 'testHistory',
        select: 'startDate completedDate score test'
    }
]

router.route('/').get(advancedResults(STUDENT, populateRefs), protect, authorize('facilitator', 'admin', 'student'), getStudents).post(createStudent);
router.route('/:id').get(advancedResultsById(STUDENT, populateRefs), protect, authorize('facilitator', 'admin', 'student'), getStudent);
router.route('/:id/test/subscribe').put(protect, authorize('student'), subscribeTest);
router.route('/:id/note/subscribe').put(protect, authorize('student'), subscribeNote);
router.route('/:id/test/:testid/start').put(protect, authorize('student'), startTest);
router.route('/:id/test/:testid/end').put(protect, authorize('student'), completeTest);

module.exports = router;