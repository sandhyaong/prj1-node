const ErrorResponse = require('../utils/errorResponse');
const asyncHandler = require('../middleware/async');
const User = require('../models/Users');
const STUDENT = require('../models/Student');

// @desc      Get all users
// @route     GET /api/v1/auth/users
// @access    Private/Admin
exports.getUsers = asyncHandler(async (req, res, next) => {
  const users = await User.find();
  res.status(200).json(res.advancedResults);
});

// @desc      Get single user
// @route     GET /api/v1/auth/users/:id
// @access    Private/Admin
exports.getUser = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.params.id);

  res.status(200).json(user);
});

// @desc      Create user
// @route     POST /api/v1/auth/users
// @access    Private/Admin
exports.createUser = asyncHandler(async (req, res, next) => {
  const user = await User.create(req.body);
  let student;
  console.log('student', req.body);
  console.log('student', req.body.role);
  console.log('new user', user._id);
  if (req.body.role === 'student') {
    const studentReqBody = {};

    //Add user to req.body
    studentReqBody.account = user._id;
    studentReqBody.testSubscriptions = [];
    studentReqBody.noteSubscriptions = [];
    console.log('student req obj', studentReqBody);
    student = await STUDENT.create(studentReqBody);
  }
  const result = {
    data: {
      name: user.name,
      email: user.email,
      student: student
    },
    success: true
  };

  res.status(201).json(result);
});

// @desc      Update user
// @route     PUT /api/v1/auth/users/:id
// @access    Private/Admin
exports.updateUser = asyncHandler(async (req, res, next) => {
  const user = await User.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true
  });
  const userList = await User.find({ archived: false });
  res.status(200).json(userList);
});

// @desc      Delete user
// @route     DELETE /api/v1/auth/users/:id
// @access    Private/Admin
exports.deleteUser = asyncHandler(async (req, res, next) => {
  let user = await User.findById(req.params.id);
  if (user.role === 'admin') {
    return next(new ErrorResponse('You are not authorized to delete admin user', 403));
  }

  user = await User.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true
  });

  res.status(200).json(user);
});
