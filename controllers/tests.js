const path = require('path');
const ErrorResponse = require('../utils/errorResponse');
const asyncHandler = require('../middleware/async');
const TEST = require('../models/Tests');
const MCQ = require('../models/Mcqs');

// @desc        Get All Tests
// @route       GET /api/v1/Tests
// @access      Super Admin
exports.getTests = asyncHandler(async (req, res, next) => {

    res.status(200).json(res.advancedResults);
});

// @desc        Get Test
// @route       GET /api/v1/Tests/:id
// @access      Super Admin
exports.getTest = asyncHandler(async (req, res, next) => {
    res.status(200).json(res.advancedResultsById);
});

// @desc        Create Test
// @route       POST /api/v1/Tests
// @access      Super Admin
exports.createTestAndUpdateMCQs = asyncHandler(async (req, res, next) => {
    //Add user to req.body
    req.body.createdByUserId = req.user.id;
    req.body.lastModifiedByUserId = req.user.id;
    req.body.lastModifiedBy = req.user.name;

    const test = await TEST.create(req.body);
    const getNewTestId = test._id;
    const questionIds = test.questions;

    const updateMcq = await MCQ.updateMany(
        { '_id': { $in: questionIds } },
        { $addToSet: { testIds: { $each: [getNewTestId] }, $set: { lastModifiedByUserId: req.user.id, lastModifiedBy: req.user.name } } }
    );

    res.status(201).json(test);
});

// @desc        Update Test
// @route       PUT /api/v1/Tests/:id
// @access      Super Admin
exports.updateTest = asyncHandler(async (req, res, next) => {
    let test = await TEST.findById(req.params.id);
    if (!test) {
        return next(new ErrorResponse(`Test not found with id ${req.params.id}`, 404));
    }
    if (test.createdByUserId.toString() !== req.user.id && req.user.role !== 'student') {
        return next(new ErrorResponse(`User with id ${req.user.id} is not authorized to update the test`, 401));
    }

    req.body.lastModifiedByUserId = req.user.id;
    req.body.lastModifiedBy = req.user.name;

    test = await TEST.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
        runValidators: true
    });
    const questionIds = test.questions;
    if (req.body.archived == true) {
        const updateMcq = await MCQ.updateMany(
            { '_id': { $in: questionIds } },
            { $pull: { testIds: { $in: [test._id] } }, $set: { lastModifiedByUserId: req.user.id, lastModifiedBy: req.user.name } }
        );
    } else {
        const updateMcq = await MCQ.updateMany(
            { '_id': { $in: questionIds } },
            { $addToSet: { testIds: { $each: [test._id] } }, $set: { lastModifiedByUserId: req.user.id, lastModifiedBy: req.user.name } }
        );
    }
    res.status(200).json(test);
});

// @desc        Delete Test
// @route       DETELE /api/v1/Tests
// @access      Super Admin
exports.deleteTest = asyncHandler(async (req, res, next) => {
    let test = await TEST.findById(req.params.id);
    if (!test) {
        return next(new ErrorResponse(`Test not found with id ${req.params.id}`, 404));
    }
    if (test.createdByUserId.toString() !== req.user.id && req.user.role !== 'student') {
        return next(new ErrorResponse(`User with id ${req.user.id} is not authorized to update the test`, 401));
    }

    req.body.lastModifiedByUserId = req.user.id;
    req.body.lastModifiedBy = req.user.name;

    test = await TEST.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
        runValidators: true
    });
    res.status(200).json(test);
});

// @desc        Upload PDF
// @route       PUT /api/v1/Tests/:id/upload-pdf
// @access      Super Admin
exports.uploadTestPdf = asyncHandler(async (req, res, next) => {
    const test = await TEST.findById(req.params.id);
    if (!test) {
        return next(new ErrorResponse(`Test not found with id ${req.params.id}`, 404));
    }

    if (test.createdByUserId.toString() !== req.user.id && req.user.role !== 'student') {
        return next(new ErrorResponse(`User with id ${req.user.id} is not authorized to update the test`, 401));
    }

    if (!req.files) {
        return next(new ErrorResponse(`Please upload a file`, 400));
    }
    console.log('check file', req.files);
    const file = req.files.file;

    if (!file.mimetype.startsWith('application')) {
        return next(new ErrorResponse(`Please upload a PDF file`, 400));
    }

    if (file.size > process.env.MAX_FILE_UPLOAD) {
        return next(new ErrorResponse(`Please upload a PDF file less than ${process.env.MAX_FILE_UPLOAD}`, 400));
    }

    file.name = `application_${test._id}${path.parse(file.name).ext}`;

    file.mv(`${process.env.FILE_UPLOAD_PATH}/${file.name}`, async err => {
        if (err) {
            console.log(err);
            return next(new ErrorResponse(`Something went wrong, please try again`, 500));
        }

        await TEST.findByIdAndUpdate(req.params.id, { isPdfAvailable: true, pdfName: file.name });

        const responseString = `${file.name} is uploaded successfully`;

        res.status(200).json(responseString);
    });
});

// @desc        Get All Tests By SubjectId and with MCQ details
// @route       GET /api/v1/Testslist
// @access      Super Admin
exports.getTestsWithMCQDetails = asyncHandler(async (req, res, next) => {
    const testsList = await TEST.find();
    let query;
    const getQueryProperties = Object.keys(req.query);
    getQueryProperties.forEach(item => {
        if (req.query[item] == "null") {
            delete req.query[item];
        }
    });

    const reqQuery = { ...req.query };

    const removeFields = ['select', 'sort'];
    removeFields.forEach(param => delete reqQuery[param]);
    let queryStr = JSON.stringify(reqQuery);
    queryStr = queryStr.replace(/\b(gt|gte|lt|lte)\b/g, match => `$${match}`);

    query = TEST.find(JSON.parse(queryStr));
    console.log('query search', reqQuery);

    if (req.query.select) {
        const fields = req.query.select.split(',').join(' ');
        query = query.select(fields);
    }

    if (req.query.sort) {
        const sortBy = req.query.select.split(',').join(' ');
        query = query.sort(sortBy);
    } else {
        query = query.sort('-createdAt');
    }

    if (reqQuery.search) {
        console.log('query search', reqQuery.search);
        const searchRegex = new RegExp(reqQuery.search, 'i');
        query = TEST.find({
            name: { $regex: searchRegex }
        });
    }

    const tests = await query;
    res.status(200).json(tests);
});