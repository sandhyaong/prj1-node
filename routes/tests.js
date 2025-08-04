const express = require('express');
const { getTests, getTest, createTestAndUpdateMCQs: createTest, updateTest, deleteTest, uploadTestPdf } = require('../controllers/tests');

const McqRouter = require('./mcqs');
const TEST = require('../models/Tests');
const router = express.Router();
const advancedResults = require('../middleware/advancedResults');
const advancedResultsById = require('../middleware/advancedResultsById');
const { protect, authorize } = require('../middleware/auth');

//Re-route into other resource routes
router.use('/:testId/mcqs', McqRouter);

const populateRefs = [
    {
        path: 'questions',
        select: 'name questionDescription questionImage questionImageName archived optionGroup type flagError'
    },
    {
        path: 'subject',
        select: 'name archived'
    },
    {
        path: 'unit',
        select: 'name archived'
    }
]

const forIndividualTestPopulateRefs = [
    {
        path: 'questions',
        select: 'name questionDescription questionImage questionImageName archived optionGroup type flagError'
    },
    {
        path: 'subject',
        select: 'name archived'
    },
    {
        path: 'unit',
        select: 'name archived'
    }
]

router.route('/').get(advancedResults(TEST, populateRefs), protect, authorize('facilitator', 'admin', 'student'), getTests).post(protect, authorize('facilitator', 'admin'), createTest);
router.route('/:id').get(advancedResultsById(TEST, forIndividualTestPopulateRefs), protect, authorize('facilitator', 'admin', 'student'), getTest).put(protect, authorize('facilitator', 'admin'), updateTest).delete(protect, authorize('facilitator', 'admin'), deleteTest);
router.route('/:id/upload-pdf').put(protect, authorize('facilitator', 'admin'), uploadTestPdf);

module.exports = router;