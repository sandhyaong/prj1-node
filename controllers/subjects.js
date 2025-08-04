const ErrorResponse = require('../utils/errorResponse');
const asyncHandler = require('../middleware/async');
const Subject = require('../models/Subjects');

// @desc        Get All Subjects
// @route       GET /api/v1/Subjects
// @access      Super Admin
exports.getSubjects = asyncHandler(async (req, res, next) => {
    res.status(200).json(res.advancedResults);
});

// @desc        Get Subject
// @route       GET /api/v1/Subjects/:id
// @access      Super Admin
exports.getSubject = asyncHandler(async (req, res, next) => {
    const subject = await Subject.findById(req.params.id);
    if (!subject) {
        return next(new ErrorResponse(`Subject not found with id ${req.params.id}`, 404));
    }
    res.status(200).json(subject);
});

// @desc        Create Subject
// @route       POST /api/v1/Subjects
// @access      Super Admin
exports.createSubject = asyncHandler(async (req, res, next) => {
    //Add user to req.body
    req.body.createdByUserId = req.user.id;
    req.body.lastModifiedByUserId = req.user.id;
    req.body.lastModifiedBy = req.user.name;

    const subject = await Subject.create(req.body);
    res.status(201).json(subject);
});

// @desc        Update Subject
// @route       PUT /api/v1/Subjects/:id
// @access      Super Admin
exports.updateSubject = asyncHandler(async (req, res, next) => {
    let subject = await Subject.findById(req.params.id);
    if (!subject) {
        return next(new ErrorResponse(`Subject not found with id ${req.params.id}`, 404));
    }

    if (subject.createdByUserId.toString() !== req.user.id && req.user.role !== 'student') {
        return next(new ErrorResponse(`User with id ${req.user.id} is not authorized to update the subject`, 401));
    }

    req.body.lastModifiedByUserId = req.user.id;
    req.body.lastModifiedBy = req.user.name;

    subject = await Subject.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
        runValidators: true
    });
    const subjectList = await Subject.find({ archived: false });
    res.status(200).json(subjectList);
});

// @desc        Delete Subject
// @route       DETELE /api/v1/Subjects
// @access      Super Admin
exports.deleteSubject = asyncHandler(async (req, res, next) => {
    let subject = await Subject.findById(req.params.id);
    if (!subject) {
        return next(new ErrorResponse(`Subject not found with id ${req.params.id}`, 404));
    }

    if (subject.createdByUserId.toString() !== req.user.id && req.user.role !== 'student') {
        return next(new ErrorResponse(`User with id ${req.user.id} is not authorized to update the subject`, 401));
    }

    req.body.lastModifiedByUserId = req.user.id;
    req.body.lastModifiedBy = req.user.name;

    subject = await Subject.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
        runValidators: true
    });
    res.status(200).json(subject);
});