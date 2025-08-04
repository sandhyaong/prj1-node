const ErrorResponse = require('../utils/errorResponse');
const asyncHandler = require('../middleware/async');
const SubUnit = require('../models/SubUnit');

// @desc        Get All Units
// @route       GET /api/v1/Units
// @access      Super Admin
exports.getSubUnits = asyncHandler(async (req, res, next) => {
    const subjectId = req.query.subjectIds;
    const unitsId = req.query.unitsId;
    let subunitList;
    console.log('check subject id', unitsId ? true : false);
    if (subjectId && unitsId) {
        subunitList = await SubUnit.find({subjectId: { $all: [subjectId] } , unitsId: { $all: [unitsId] } });
    }else if(unitsId){
        subunitList = await SubUnit.find({unitsId: { $all: [unitsId] } });
    } 
    else {
        subunitList = await SubUnit.find({ archived: false });
    }

    res.status(200).json(subunitList);
    // const units = await Unit.find();
    // res.status(200).json(units);
});

// @desc        Get All Units by search
// @route       GET /api/v1/Units/search
// @access      Super Admin
exports.getSearchSubUnits = asyncHandler(async (req, res, next) => {
    res.status(200).json(res.advancedResults);
    // const units = await Unit.find({ archived: req.query.archived });
    // res.status(200).json(units);
});

// @desc        Get Unit
// @route       GET /api/v1/Units/:id
// @access      Super Admin
exports.getSubUnit = asyncHandler(async (req, res, next) => {
    console.log(req)
    const subunit = await SubUnit.findById(req.params.id);
    if (!subunit) {
        return next(new ErrorResponse(`Subunit not found with id ${req.params.id}`, 404));
    }
    res.status(200).json(subunit);
});

// @desc        Create Unit
// @route       POST /api/v1/Units
// @access      Super Admin
exports.createSubUnit = asyncHandler(async (req, res, next) => {
    //Add user to req.body
    req.body.createdByUserId = req.user.id;
    req.body.lastModifiedByUserId = req.user.id;
    req.body.lastModifiedBy = req.user.name;

    const Subunit = await SubUnit.create(req.body);
    res.status(201).json(Subunit);
});

// @desc        Update Unit
// @route       PUT /api/v1/Units/:id
// @access      Super Admin
exports.updateSubUnit = asyncHandler(async (req, res, next) => {
    let subunit = await SubUnit.findById(req.params.id);

    if (!subunit) {
        return next(new ErrorResponse(`Subnit not found with id ${req.params.id}`, 404));
    }

    // if (unit.createdByUserId.toString() !== req.user.id && req.user.role !== 'student') {
    //     return next(new ErrorResponse(`User with id ${req.user.id} is not authorized to update the unit`, 401));
    // }

    req.body.lastModifiedByUserId = req.user.id;
    req.body.lastModifiedBy = req.user.name;

    subunit = await SubUnit.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
        runValidators: true
    });
    const subunitList = await SubUnit.find({ archived: false });
    res.status(200).json(subunitList);
});

// @desc        Delete Unit
// @route       DETELE /api/v1/Units
// @access      Super Admin
exports.deleteSubUnit = asyncHandler(async (req, res, next) => {
    let subunit = await SubUnit.findById(req.params.id);

    if (!subunit) {
        return next(new ErrorResponse(`Subunit not found with id ${req.params.id}`, 404));
    }

    if (subunit.createdByUserId.toString() !== req.user.id && req.user.role !== 'student') {
        return next(new ErrorResponse(`User with id ${req.user.id} is not authorized to update the subunit`, 401));
    }

    req.body.lastModifiedByUserId = req.user.id;
    req.body.lastModifiedBy = req.user.name;

    subunit = await SubUnit.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
        runValidators: true
    });
    res.status(200).json(subunit);
});