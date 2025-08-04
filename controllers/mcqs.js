const path = require('path');
const ErrorResponse = require('../utils/errorResponse');
const asyncHandler = require('../middleware/async');
const MCQ = require('../models/Mcqs');
const USER = require('../models/Users');
const SUBJECT = require('../models/Subjects');
const UNIT = require('../models/Units');

// @desc        Get All MCQs
// @route       GET /api/v1/mcqs
// @access      Facilitator || Admin || Student
exports.getMcqs = asyncHandler(async (req, res, next) => {
    res.status(200).json({data:req.advancedResults, count: res.totalDocuments});
});

// @desc        Get MCQ
// @route       GET /api/v1/mcqs/:id
// @access      Facilitator || Admin || Student
exports.getMcq = asyncHandler(async (req, res, next) => {
    const mcq = await MCQ.findById(req.params.id);
    if (!mcq) {
        return next(new ErrorResponse(`MCQ not found with id ${req.params.id}`, 404));
    }
    res.status(200).json(mcq);
});

// @desc        Get MCQ with respect to test
// @route       GET /api/v1/mcqs/:testId
// @access      Facilitator || Admin || Student
exports.getMcqsForTest = asyncHandler(async (req, res, next) => {
    const testId = req.params.testId
    if (!testId) {
        return next(new ErrorResponse(`MCQ with test id ${req.params.id} not found`, 404));
    }
    console.log('check testId', testId);
    const mcqFilteredList = await MCQ.find({ testIds: { $all: [testId] } });
    res.status(200).json(mcqFilteredList);
});

// @desc        Create MCQ
// @route       POST /api/v1/mcqs
// @access      Facilitator || Admin
exports.createMcq = asyncHandler(async (req, res, next) => {
    //Add user to req.body
    req.body.createdByUserId = req.user.id;
    req.body.lastModifiedByUserId = req.user.id;
    req.body.lastModifiedBy = req.user.name;

    if(!(await MCQ.findOne({name: req.body.name}))){
        const mcq = await MCQ.create(req.body);
        res.status(201).json(mcq);
    } else {
        res.status(400).json({error: "Record already exist."});
    }
});

// @desc        Update MCQ
// @route       PUT /api/v1/mcqs/:id
// @access      Facilitator || Admin
// exports.updateMcq = asyncHandler(async (req, res, next) => {
//     const pageNumber = req.query.pageNumber || 1; // Default to page 1 if pageNumber is not provided
//     const pageSize = req.query.pageSize || 10;
//     const skip = (pageNumber - 1) * pageSize;
//     let mcq = await MCQ.findById(req.params.id).skip(skip)
//     .limit(pageSize);
//     if (!mcq) {
//         return next(new ErrorResponse(`MCQ not found with id ${req.params.id}`, 404));
//     }
//     // Below is to check if 
//     // if (mcq.createdByUserId.toString() !== req.user.id && req.user.role !== 'student') {
//     // if (req.user.role == 'student') {
//     //     return next(new ErrorResponse(`User with id ${req.user.id} is not authorized to update the mcq`, 401));
//     // }

//     req.body.lastModifiedByUserId = req.user.id;
//     req.body.lastModifiedBy = req.user.name;

//     await MCQ.findByIdAndUpdate(req.params.id, req.body, {
//         new: true,
//         runValidators: true
//     });
//     console.log('check queryParam', req.query.archived);
//     mcq = await MCQ.find({ archived: false });
//     res.status(200).json(mcq);
// });
exports.updateMcq = asyncHandler(async (req, res, next) => {
    const pageNumber = req.query.pageNumber || 1; // Default to page 1 if pageNumber is not provided
    const pageSize = req.query.pageSize || 10;
    const skip = (pageNumber - 1) * pageSize;

    let mcq = await MCQ.findById(req.params.id);
    if (!mcq) {
        return next(new ErrorResponse(`MCQ not found with id ${req.params.id}`, 404));
    }

    req.body.lastModifiedByUserId = req.user.id;
    req.body.lastModifiedBy = req.user.name;

    await MCQ.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
        runValidators: true
    });

    // Fetch paginated data after update
    mcq = await MCQ.find({ archived: false }).skip(skip).limit(pageSize);

    res.status(200).json(mcq);
});

// @desc        Update MCQ
// @route       PUT /api/v1/mcqs/:testId/updatemcq
// @access      Facilitator || Admin
exports.updateMcqWithTestId = asyncHandler(async (req, res, next) => {
    const getMcqIds = req.query.questions;
    const testId = req.params.testId;

    const updateMcq = await MCQ.updateMany(
        { '_id': { $in: getMcqIds.split(',') } },
        { $addToSet: { testIds: { $each: [testId] } }, $set: { lastModifiedByUserId: req.user.id, lastModifiedBy: req.user.name } }
    );
    const mcqFilteredList = await MCQ.find({ testIds: { $all: [testId] } });
    res.status(200).json(mcqFilteredList);
});

// @desc        Delete MCQ
// @route       DETELE /api/v1/mcqs
// @access      Facilitator || Admin
exports.deleteMcq = asyncHandler(async (req, res, next) => {
    let mcq = await MCQ.findById(req.params.id);
    if (!mcq) {
        return next(new ErrorResponse(`MCQ not found with id ${req.params.id}`, 404));
    }
    if (mcq.createdByUserId.toString() !== req.user.id && req.user.role !== 'student') {
        return next(new ErrorResponse(`User with id ${req.user.id} is not authorized to update the mcq`, 401));
    }

    req.body.lastModifiedByUserId = req.user.id;
    req.body.lastModifiedBy = req.user.name;

    await MCQ.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
        runValidators: true
    });
    console.log('check queryParam', req.query.archived);
    mcq = await MCQ.find({ archived: req.query.archived });
    res.status(200).json(mcq);
});

// @desc        Upload Question Image
// @route       PUT /api/v1/mcqs/:id/upload-question-image
// @access      Facilitator, Admin, SuperAdmin
exports.uploadMcqImage = asyncHandler(async (req, res, next) => {
    const mcq = await MCQ.findById(req.params.id);
    console.log('check file', req.files);
    console.log('check mcq', mcq);
    if (!mcq) {
        return next(new ErrorResponse(`MCQ not found with id ${req.params.id}`, 404));
    }

    if (mcq.createdByUserId.toString() !== req.user.id && req.user.role !== 'student') {
        return next(new ErrorResponse(`User with id ${req.user.id} is not authorized to update the mcq`, 401));
    }

    if (!req.files) {
        return next(new ErrorResponse(`Please upload a file`, 400));
    }
    console.log('check file', req.files);
    const file = req.files.file;

    if (!file.mimetype.startsWith('image')) {
        return next(new ErrorResponse(`Please upload a Image file`, 400));
    }

    if (file.size > process.env.MAX_FILE_UPLOAD) {
        return next(new ErrorResponse(`Please upload a Image file less than ${process.env.MAX_FILE_UPLOAD}`, 400));
    }

    file.name = `questionimage_${mcq._id}${path.parse(file.name).ext}`;

    file.mv(`${process.env.FILE_UPLOAD_PATH}/${file.name}`, async err => {
        if (err) {
            console.log(err);
            return next(new ErrorResponse(`Something went wrong, please try again`, 500));
        }

        await MCQ.findByIdAndUpdate(req.params.id, { questionImage: true, questionImageName: file.name });

        const responseString = `${file.name} is uploaded successfully`;

        res.status(200).json({
            success: true,
            message: responseString
        });
    });
});

// @desc        Upload explanation Image
// @route       PUT /api/v1/mcqs/:id/upload-explanation-image
// @access      Facilitator, Admin, SuperAdmin
exports.uploadexplanationImage = asyncHandler(async (req, res, next) => {
    const mcq = await MCQ.findById(req.params.id);
    if (!mcq) {
        return next(new ErrorResponse(`MCQ not found with id ${req.params.id}`, 404));
    }

    if (mcq.createdByUserId.toString() !== req.user.id && req.user.role !== 'student') {
        return next(new ErrorResponse(`User with id ${req.user.id} is not authorized to update the mcq`, 401));
    }

    if (!req.files) {
        return next(new ErrorResponse(`Please upload a file`, 400));
    }
    console.log('check file', req.files);
    const file = req.files.file;

    if (!file.mimetype.startsWith('image')) {
        return next(new ErrorResponse(`Please upload a PDF file`, 400));
    }

    if (file.size > process.env.MAX_FILE_UPLOAD) {
        return next(new ErrorResponse(`Please upload a PDF file less than ${process.env.MAX_FILE_UPLOAD}`, 400));
    }

    file.name = `explanationimage_${mcq._id}${path.parse(file.name).ext}`;

    file.mv(`${process.env.FILE_UPLOAD_PATH}/${file.name}`, async err => {
        if (err) {
            console.log(err);
            return next(new ErrorResponse(`Something went wrong, please try again`, 500));
        }

        await MCQ.findByIdAndUpdate(req.params.id, { isquestionexplanation: true, explanationImage: file.name });

        const responseString = `${file.name} is uploaded successfully`;

        res.status(200).json({
            success: true,
            message: responseString
        });
    });
});

// @desc        Get All MCQs With FlagErrors
// @route       GET /api/v1/mcqs/flagerrors
// @access      Facilitator || Admin || Student
exports.getFlagErrorMcqs = asyncHandler(async (req, res, next) => {
    let query;
    // const queryParam = req.query == (null || undefined) ? null : req.query;

    const getQueryProperties = Object.keys(req.query);
    getQueryProperties.forEach(item => {
        if (req.query[item] == "null") {
            delete req.query[item];
        }
    });
    console.log('final query', req.query);
    const reqQuery = { ...req.query };

    const removeFields = ['select', 'sort'];
    removeFields.forEach(param => delete reqQuery[param]);
    let queryStr = JSON.stringify(reqQuery);
    queryStr = queryStr.replace(/\b(gt|gte|lt|lte)\b/g, match => `$${match}`);

    query = MCQ.find(JSON.parse(queryStr));

    if (req.query.select) {
        const fields = req.query.select.split(',').join(' ');
        query = query.select(fields);
    }

    let mcqs = await query;
    res.status(200).json(mcqs);
});