const crypto = require('crypto');
const ErrorResponse = require('../utils/errorResponse');
const asyncHandler = require('../middleware/async');
const sendEmail = require('../utils/sendEmail');
const User = require('../models/Users');
const STUDENT = require('../models/Student');

// @desc        Register User
// @route       POST /api/v1/auth/register
// @access      Admin
exports.register = asyncHandler(async (req, res, next) => {
    const user = await User.create(req.body);
    if (req.body.role === undefined) {
        const studentReqBody = {};

        //Add user to req.body
        studentReqBody.account = user._id;
        studentReqBody.testSubscriptions = [];
        studentReqBody.noteSubscriptions = [];

        STUDENT.create(studentReqBody);
    }
    sendTokenResponse(user, 200, res);
});

// @desc        Login
// @route       POST /api/v1/auth/login
// @access      Public
exports.login = asyncHandler(async (req, res, next) => {
    const { email, password } = req.body;

    //validate email & Password
    if (!email || !password) {
        return next(new ErrorResponse('Please provide an email and password', 400));
    }

    //check for user
    const user = await User.findOne({ email }).select('+password');

    if (!user) {
        return next(new ErrorResponse('Invalid credentials', 401));
    }

    const isPassowrdMatch = await user.matchPassword(password);

    if (!isPassowrdMatch) {
        return next(new ErrorResponse('Invalid credentials', 401));
    }

    sendTokenResponse(user, 200, res);
});


// @desc        Current User
// @route       get /api/v1/auth/currentUser
// @access      Private
exports.currentUser = asyncHandler(async (req, res, next) => {
    const user = await User.findById(req.user.id);

    res.status(200).json(user);
});

// @desc        Forgot Passowrd
// @route       get /api/v1/auth/forgotpassword
// @access      Public
exports.forgotpassword = asyncHandler(async (req, res, next) => {
    const user = await User.findOne({ email: req.body.email });

    if (!user) {
        return next(new ErrorResponse('Email does not exist', 404));
    }
    console.log('check', req);
    //Get reset token
    const resetToken = user.getResetPasswordToken();
    await user.save({ validateBeforeSave: false });
    //need to change it to front end route after testing this.
    const resetUrl = `${req.protocol}://${req.get('host')}/resetpassword?resettoken=${resetToken}`;

    const message = `You are receiveing this because you have requested to reset the password.\n\n Please click on below link to do reset your password \n\n ${resetUrl}`;

    try {
        await sendEmail({
            email: req.body.email,
            subject: 'Reset Password Request!',
            message
        });

        res.status(200).json({ success: true, data: 'Reset link sent successfully' });
    } catch (error) {
        user.resetPasswordToken = undefined;
        user.resetPasswordExpire = undefined;

        await user.save({ validateBeforeSave: false });

        return next(new ErrorResponse('Reset link could not be sent', 500));
    }

    res.status(200).json(user);
});

// @desc        Reset password
// @route       get /api/v1/auth/resetpassword:resettoken
// @access      Private
exports.resetPassword = asyncHandler(async (req, res, next) => {
    const resetPasswordToken = crypto.createHash('sha256').update(req.params.resettoken).digest('hex');

    const user = await User.findOne({
        resetPasswordToken
    });

    if (!user) {
        return next(new ErrorResponse('Token Expired try again', 400));
    }

    //set new password
    user.password = req.body.password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save();

    sendTokenResponse(user, 200, res);
});

// @desc        Update Details
// @route       PUT /api/v1/auth/updatedetails
// @access      Private
exports.updateDetails = asyncHandler(async (req, res, next) => {
    const fieldsToUpdate = {
        email: req.body.email,
        name: req.body.name
    }
    const user = await User.findByIdAndUpdate(req.user.id, fieldsToUpdate, {
        new: true,
        runValidators: true
    });

    res.status(200).json(user);
});

// @desc        Update Password
// @route       PUT /api/v1/auth/updatepassword
// @access      Private
exports.updatePassword = asyncHandler(async (req, res, next) => {
    const user = await User.findById(req.user.id).select('+password');

    if (!(await user.matchPassword(req.body.currentPassword))) {
        return next(new ErrorResponse('Password in correct', 401));
    }

    user.password = req.body.password;
    await user.save();

    sendTokenResponse(user, 200, res);
});

//Get token from model, create cookie and send response
const sendTokenResponse = (user, statusCode, res) => {
    const token = user.getSignedJwtToken();

    const options = {
        expires: new Date(Date.now() + process.env.JWT_COOKIE_EXPIRE * 24 * 60 * 60 * 1000),
        httpOnly: true
    };

    if (process.env.NODE_ENV === 'production') {
        options.secure = true;
        res.status(statusCode).cookie('token', token, options).json({ success: true, token });
    } else {
        res.status(statusCode).json({ success: true, token });
    }
}