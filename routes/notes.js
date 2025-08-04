const express = require('express');
const { getNotes, getNote, createNote, createUploadPdf, updateUploadPdf, updateNote, deleteNote } = require('../controllers/notes');
const router = express.Router();
const NOTE = require('../models/Notes');

const advancedResults = require('../middleware/advancedResults');
const advancedResultsById = require('../middleware/advancedResultsById');
const { protect, authorize } = require('../middleware/auth');

const populateRefs = [
    {
        path: 'subject',
        select: 'name archived'
    },
    {
        path: 'unit',
        select: 'name archived'
    }
]

router.route('/').get(advancedResults(NOTE, populateRefs), protect, authorize('facilitator', 'admin', 'student'), getNotes).post(protect, authorize('facilitator', 'admin'), createNote);
router.route('/:id').get(advancedResultsById(NOTE, populateRefs), protect, authorize('facilitator', 'admin', 'student'), getNote).put(protect, authorize('facilitator', 'admin'), updateNote).delete(protect, authorize('facilitator', 'admin'), deleteNote);
router.route('/create-upload').post(protect, authorize('facilitator', 'admin'), createUploadPdf);
router.route('/:id/update-upload').put(protect, authorize('facilitator', 'admin'), updateUploadPdf);
module.exports = router;