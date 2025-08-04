const ErrorResponse = require('../utils/errorResponse');
const asyncHandler = require('../middleware/async');
const TESTHISTORY = require('../models/StudentTestHistory');

// @desc        Get All TestHistory
// @route       GET /api/v1/testhistory
// @access      Admins Facilitator
exports.getAllTestsTaken = asyncHandler(async (req, res, next) => {
    res.status(200).json(res.advancedResults);
});

// @desc        Get TestHistory by Id
// @route       GET /api/v1/testhistory/:id
// @access      Admins Facilitator Student
exports.getTestHistory = asyncHandler(async (req, res, next) => {
    const TestHistory = await TESTHISTORY.findById(req.params.id);
    console.log('check subscription', TestHistory);
    if (!TestHistory) {
        return next(new ErrorResponse(`Subscription not found with user id ${req.params.id}`, 404));
    }
    res.status(200).json(res.advancedResultsById);
});

// @desc        Get TestHistory by user
// @route       GET /api/v1/student/:studentid/testhistory/:id
// @access      Admins Facilitator Student
exports.getTestHistoryByUser = asyncHandler(async (req, res, next) => {
    const TestHistory = await TESTHISTORY.find({ student: req.params.studentid });
    console.log('check subscription', TestHistory);
    if (!TestHistory) {
        return next(new ErrorResponse(`Subscription not found with user id ${req.params.id}`, 404));
    }
    res.status(200).json(TestHistory);
});