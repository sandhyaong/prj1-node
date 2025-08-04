const ErrorResponse = require('../utils/errorResponse');
const asyncHandler = require('../middleware/async');
const SUBSCRIPTION = require('../models/Subscription');

// @desc        Get All Subscriptions
// @route       GET /api/v1/subscriptions
// @access      Admins Facilitator
exports.getSubscriptions = asyncHandler(async (req, res, next) => {
    res.status(200).json(res.advancedResults);
});

// @desc        Get Subscriptions by user
// @route       GET /api/v1/subscriptions/userId
// @access      Admins Facilitator Student
exports.getSubscription = asyncHandler(async (req, res, next) => {
    const test = {
        path: 'testId',
        select: 'name subscription price activated archived validity'
    };
    const note = {
        path: 'noteId',
        select: 'name subscription price activated archived validity'
    };
    const subscriptions = await SUBSCRIPTION.find({ subscribedByUserId: req.params.id }).populate('subscribedByUserId').populate(test).populate(note);
    console.log('check subscription', subscriptions);
    if (!subscriptions) {
        return next(new ErrorResponse(`Subscription not found with user id ${req.params.id}`, 404));
    }
    res.status(200).json(subscriptions);
});