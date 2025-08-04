const path = require('path');
const ErrorResponse = require('../utils/errorResponse');
const asyncHandler = require('../middleware/async');
const NOTE = require('../models/Notes');
const UNIT = require('../models/Units');
const SUBJECT = require('../models/Subjects');
const SUBUNIT = require('../models/SubUnit')

// @desc        Get All Notes
// @route       GET /api/v1/notes
// @access      Super Admin
exports.getNotes = asyncHandler(async (req, res, next) => {

    res.status(200).json(res.advancedResults);
});

// @desc        Get note
// @route       GET /api/v1/notes/:id
// @access      Super Admin
exports.getNote = asyncHandler(async (req, res, next) => {
    res.status(200).json(res.advancedResultsById);
});

// @desc        Create note
// @route       POST /api/v1/notes
// @access      Super Admin
exports.createNote = asyncHandler(async (req, res, next) => {
    //Add user to req.body
    req.body.createdByUserId = req.user.id;
    req.body.lastModifiedByUserId = req.user.id;
    req.body.lastModifiedBy = req.user.name;

    const note = await NOTE.create(req.body);
    res.status(201).json(note);
});

// @desc        Update note
// @route       PUT /api/v1/notes/:id
// @access      Super Admin
exports.updateNote = asyncHandler(async (req, res, next) => {
    let note = await NOTE.findById(req.params.id);
    if (!note) {
        return next(new ErrorResponse(`note not found with id ${req.params.id}`, 404));
    }

    if (note.createdByUserId.toString() !== req.user.id && req.user.role !== 'student') {
        return next(new ErrorResponse(`User with id ${req.user.id} is not authorized to update the note`, 401));
    }

    req.body.lastModifiedByUserId = req.user.id;
    req.body.lastModifiedBy = req.user.name;

    note = await NOTE.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
        runValidators: true
    });

    res.status(200).json(note);
});

// @desc        Delete note
// @route       DETELE /api/v1/notes
// @access      Super Admin
exports.deleteNote = asyncHandler(async (req, res, next) => {
    let note = await NOTE.findById(req.params.id);
    if (!note) {
        return next(new ErrorResponse(`note not found with id ${req.params.id}`, 404));
    }

    if (note.createdByUserId.toString() !== req.user.id && req.user.role !== 'student') {
        return next(new ErrorResponse(`User with id ${req.user.id} is not authorized to update the note`, 401));
    }

    req.body.lastModifiedByUserId = req.user.id;
    req.body.lastModifiedBy = req.user.name;

    note = await NOTE.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
        runValidators: true
    });
    res.status(200).json(note);
});

// @desc        Create & Upload PDF
// @route       POST /api/v1/notes/create-upload
// @access      Facilitator
exports.createUploadPdf = asyncHandler(async (req, res, next) => {
    let query;
    const getQueryProperties = Object.keys(req.query);
    getQueryProperties.forEach(item => {
        if (req.query[item] == "null") {
            delete req.query[item];
        }
    });
    const unitId = req.query.unit;
    const subjectId = req.query.subject;

    console.log('check query after', req.query);

    // const unit = await NOTE.findById(note._id);
    // if (!unit) {
    //     return next(new ErrorResponse(`Unit not found with id ${req.params.id}`, 404));
    // }

    // if (req.user.role !== 'facilitator') {
    //     return next(new ErrorResponse(`User with id ${req.user.id} is not authorized to update the Unit`, 401));
    // }

    if (!req.files) {
        return next(new ErrorResponse(`Please upload a file`, 400));
    }
    console.log('check file', req.files);
    const file = req.files.file;

    if (!file.mimetype.startsWith('application')) {
        return next(new ErrorResponse(`Please upload a PDF file`, 400));
    }

    console.log(process.env.MAX_FILE_UPLOAD,'================================>')
    console.log(file.size,'<================================')
    if (file.size > process.env.MAX_FILE_UPLOAD) {
        return next(new ErrorResponse(`Please upload a PDF file less than ${process.env.MAX_FILE_UPLOAD}`, 400));
    }

    req.body.createdByUserId = req.user.id;
    req.body.lastModifiedByUserId = req.user.id;
    req.body.lastModifiedBy = req.user.name;
    req.body.isPdfAvailableFor = req.query.unit ? 'unit' : 'subject';
    req.body.subscription = req.query.subscription;
    req.body.activated = req.query.subscription == 'free' ? false : true;
    req.body.validity = req.query.validity ? req.query.validity : null;
    req.body.price = req.query.price ? req.query.price : null;
    req.body.subunit = req.query.subunit ? req.query.subunit : null;
    if (unitId) {
        req.body.subject = subjectId;
        req.body.unit = unitId;
    } else {
        req.body.subject = subjectId;
    }

    const note = await NOTE.create(req.body);
    if (!note) {
        return next(new ErrorResponse(`Something went wrong please try again.`, 400));
    }
    file.name = `application_${note._id}${path.parse(file.name).ext}`;
    file.mv(`${process.env.FILE_UPLOAD_PATH}/${file.name}`, async err => {
        if (err) {
            console.log(err);
            return next(new ErrorResponse(`Something went wrong, please try again`, 500));
        }

        const responseString = `${file.name} is uploaded successfully`;
        console.log('check file upload status', responseString);

        const result = await NOTE.findByIdAndUpdate(note._id, { PDFName: file.name }, {
            new: true,
            runValidators: true
        });

        res.status(200).json(result);
    });
});

// @desc        Update & Upload PDF
// @route       PUT /api/v1/notes/:id/update-upload
// @access      Facilitator
exports.updateUploadPdf = asyncHandler(async (req, res, next) => {
    let query;
    const getQueryProperties = Object.keys(req.query);
    getQueryProperties.forEach(item => {
        if (req.query[item] == "null") {
            delete req.query[item];
        }
    });
    const unitId = req.query.unit;
    const subjectId = req.query.subject;

    console.log('check query after', req.query);

    // const unit = await NOTE.findById(note._id);
    // if (!unit) {
    //     return next(new ErrorResponse(`Unit not found with id ${req.params.id}`, 404));
    // }

    // if (req.user.role !== 'facilitator') {
    //     return next(new ErrorResponse(`User with id ${req.user.id} is not authorized to update the Unit`, 401));
    // }

    req.body.lastModifiedByUserId = req.user.id;
    req.body.lastModifiedBy = req.user.name;
    req.body.isPdfAvailableFor = req.query.unit ? 'unit' : 'subject';
    req.body.subscription = req.query.subscription;
    req.body.validity = req.query.validity ? req.query.validity : null;
    req.body.price = req.query.price ? req.query.price : null;
    req.body.activated = req.query.subscription == 'free' ? false : true;
    if (unitId) {
        req.body.subject = subjectId;
        req.body.unit = unitId;
    } else {
        req.body.subject = subjectId;
    }

    const note = await NOTE.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
        runValidators: true
    });
    console.log('check note', note);
    if (!note) {
        return next(new ErrorResponse(`Something went wrong please try again.`, 400));
    }

    if (!req.files) {
        res.status(200).json(note);
        return;
    }
    console.log('check file', req.files);
    const file = req.files.file;

    if (!file.mimetype.startsWith('application')) {
        return next(new ErrorResponse(`Please upload a PDF file`, 400));
    }

    if (file.size > process.env.MAX_FILE_UPLOAD) {
        return next(new ErrorResponse(`Please upload a PDF file less than ${process.env.MAX_FILE_UPLOAD}`, 400));
    }

    file.name = `application_${note._id}${path.parse(file.name).ext}`;
    file.mv(`${process.env.FILE_UPLOAD_PATH}/${file.name}`, async err => {
        if (err) {
            console.log(err);
            return next(new ErrorResponse(`Something went wrong, please try again`, 500));
        }

        const responseString = `${file.name} is uploaded successfully`;
        console.log('check file upload status', responseString);

        await note.findByIdAndUpdate(note._id, { PDFName: file.name });

        res.status(200).json(note);
    });
});