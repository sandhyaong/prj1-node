const ErrorResponse = require('../utils/errorResponse');
const asyncHandler = require('../middleware/async');
const Unit = require('../models/Units');

// @desc        Get All Units
// @route       GET /api/v1/Units
// @access      Super Admin
exports.getUnits = asyncHandler(async (req, res, next) => {
    const subjectId = req.query.SubjectIds;
    let unitsList;
    console.log('check subject id', subjectId ? true : false);
    
    if (subjectId) {
        const subjects = (subjectId.split(','))
        unitsList = await Unit.find({ subjectIds: { $in: subjects } });
    } else {
        unitsList = await Unit.find({ archived: false });
    }

    res.status(200).json(unitsList);
    // const units = await Unit.find();
    // res.status(200).json(units);
});

// @desc        Get All Units by search
// @route       GET /api/v1/Units/search
// @access      Super Admin
exports.getSearchUnits = asyncHandler(async (req, res, next) => {
    res.status(200).json(res.advancedResults);
    // const units = await Unit.find({ archived: req.query.archived });
    // res.status(200).json(units);
});

// @desc        Get Unit
// @route       GET /api/v1/Units/:id
// @access      Super Admin
exports.getUnit = asyncHandler(async (req, res, next) => {
    const unit = await Unit.findById(req.params.id);
    if (!unit) {
        return next(new ErrorResponse(`Unit not found with id ${req.params.id}`, 404));
    }
    res.status(200).json(unit);
});

// @desc        Create Unit
// @route       POST /api/v1/Units
// @access      Super Admin
exports.createUnit = asyncHandler(async (req, res, next) => {
    //Add user to req.body
    req.body.createdByUserId = req.user.id;
    req.body.lastModifiedByUserId = req.user.id;
    req.body.lastModifiedBy = req.user.name;

    const unit = await Unit.create(req.body);
    res.status(201).json(unit);
});

// @desc        Update Unit
// @route       PUT /api/v1/Units/:id
// @access      Super Admin
exports.updateUnit = asyncHandler(async (req, res, next) => {
    let unit = await Unit.findById(req.params.id);

    if (!unit) {
        return next(new ErrorResponse(`Unit not found with id ${req.params.id}`, 404));
    }

    // if (unit.createdByUserId.toString() !== req.user.id && req.user.role !== 'student') {
    //     return next(new ErrorResponse(`User with id ${req.user.id} is not authorized to update the unit`, 401));
    // }

    req.body.lastModifiedByUserId = req.user.id;
    req.body.lastModifiedBy = req.user.name;

    unit = await Unit.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
        runValidators: true
    });
    const unitsList = await Unit.find({ archived: false });
    res.status(200).json(unitsList);
});

// @desc        Delete Unit
// @route       DETELE /api/v1/Units
// @access      Super Admin
exports.deleteUnit = asyncHandler(async (req, res, next) => {
    let unit = await Unit.findById(req.params.id);

    if (!unit) {
        return next(new ErrorResponse(`Unit not found with id ${req.params.id}`, 404));
    }

    if (unit.createdByUserId.toString() !== req.user.id && req.user.role !== 'student') {
        return next(new ErrorResponse(`User with id ${req.user.id} is not authorized to update the unit`, 401));
    }

    req.body.lastModifiedByUserId = req.user.id;
    req.body.lastModifiedBy = req.user.name;

    unit = await Unit.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
        runValidators: true
    });
    res.status(200).json(unit);
});