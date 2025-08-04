const express = require('express');
const advancedResults = require('../middleware/advancedResults');
const advancedResultsById = require('../middleware/advancedResultsById');
const TESTHISTORY = require('../models/StudentTestHistory');
const router = express.Router({ mergeParams: true });
const MCQ = require('../models/Mcqs');

const { protect, authorize } = require('../middleware/auth');
const { getAllTestsTaken, getTestHistory } = require('../controllers/testHistory');

const mcqModel = [{
    path: 'questions',
    model: MCQ,
    select: 'name answer flagError questionImage questionImageName explanation explanationImage explanationImageName optionGroup archived'
}];

const populateRef = [
    {
        path: 'test',
        populate: mcqModel
    }
]


router.route('/').get(advancedResults(TESTHISTORY, populateRef), protect, authorize('facilitator', 'admin'), getAllTestsTaken);
router.route('/:id').get(advancedResultsById(TESTHISTORY, populateRef), protect, authorize('facilitator', 'admin', 'student'), getTestHistory);

module.exports = router;