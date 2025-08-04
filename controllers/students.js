const ErrorResponse = require('../utils/errorResponse');
const asyncHandler = require('../middleware/async');
const STUDENT = require('../models/Student');
const SUBJECT = require('../models/Subjects');
const UNIT = require('../models/Units');
const USER = require('../models/Users');
const TEST = require('../models/Tests');
const NOTE = require('../models/Notes');
const MCQ = require('../models/Mcqs');
const TESTHISTORY = require('../models/StudentTestHistory');
const SUBSCRIPTION = require('../models/Subscription');

// @desc        Get All students
// @route       GET /api/v1/students
// @access      Student
exports.getStudents = asyncHandler(async (req, res, next) => {

    res.status(200).json(res.advancedResults);
});

// @desc        Get Student
// @route       GET /api/v1/students/:id
// @access      Student
exports.getStudent = asyncHandler(async (req, res, next) => {
    res.status(200).json(res.advancedResultsById);
});

// @desc        Create Student
// @route       POST /api/v1/students
// @access      Student
exports.createStudent = asyncHandler(async (req, res, next) => {

    const user = await USER.create(req.body);

    const studentReqBody = {};

    //Add user to req.body
    studentReqBody.account = user._id;
    studentReqBody.testSubscriptions = [];
    studentReqBody.noteSubscriptions = [];

    const student = await STUDENT.create(studentReqBody);
    const result = {
        data: {
            id: student._id,
            name: student.name,
            email: student.email
        },
        success: true
    };
    res.status(201).json(result);
});

// @desc        Subscribe Test
// @route       POST /api/v1/students/:id/test/subscribe
// @access      Student
exports.subscribeTest = asyncHandler(async (req, res, next) => {

    let student = await STUDENT.findById(req.params.id);

    let studentWithTest = await STUDENT.find({ _id: req.params.id, 'testSubscriptions.test': req.body.testId });

    console.log('check studentWithTest', studentWithTest);

    if (!student) {
        return next(new ErrorResponse(`Student not found with id ${req.params.id}`, 404));
    }

    if (student.account.toString() !== req.user.id && req.user.role !== 'student') {
        return next(new ErrorResponse(`User with id ${req.user.id} is not authorized to update the note`, 401));
    }

    const getTest = await TEST.findById(req.body.testId);

    if (!getTest) {
        return next(new ErrorResponse(`Test you are trying to subscribe not found`, 404));
    }

    let createSubscription;

    let getExpiryDate;
    if (getTest.subscription == 'free') {
        getExpiryDate = getTest.endDate;
    } else {
        const subscriptionDetails = {
            date: req.body.subscriptionDate,
            subscriptionFor: 'test',
            testId: req.body.testId,
            amountPaid: req.body.amountPaid,
            subscribedByUserId: req.params.id,
            createdByUserId: req.user.id
        }
        createSubscription = await SUBSCRIPTION.create(subscriptionDetails);
        const expireDate = new Date();
        expireDate.setDate(expireDate.getDate() + getTest.validity);
        expireDate.setUTCHours(0, 0, 0, 0);
        getExpiryDate = expireDate;
    }

    const reqBody = {
        test: req.body.testId,
        subscription: {
            date: req.body.subscriptionDate,
            subscriptionId: req.body.subscriptionId ? createSubscription._id : null,
            expireDate: getExpiryDate
        }
    };

    if (studentWithTest.length == 0) {
        student = await STUDENT.findByIdAndUpdate(req.params.id,
            {
                $push: { testSubscriptions: reqBody }
            }, {
            new: true,
            runValidators: true
        });
    } else {
        student = await STUDENT.findByIdAndUpdate(
            { _id: req.params.id, testSubscriptions: { $elemMatch: { test: req.body.testId } } },
            { $set: { 'testSubscriptions.$[elem]': reqBody } },
            {
                arrayFilters: [{ 'elem.test': req.body.testId }],
                new: true,
                runValidators: true
            },
        )
    }

    res.status(200).json(student);
});


// @desc        Subscribe Note
// @route       POST /api/v1/students/:id/note/subscribe
// @access      Student
exports.subscribeNote = asyncHandler(async (req, res, next) => {

    let student = await STUDENT.findById(req.params.id);

    let studentWithNote = await STUDENT.find({ _id: req.params.id, 'noteSubscriptions.note': req.body.noteId });

    console.log('check notes', studentWithNote);

    if (!student) {
        return next(new ErrorResponse(`Student not found with id ${req.params.id}`, 404));
    }

    if (student.account.toString() !== req.user.id && req.user.role !== 'student') {
        return next(new ErrorResponse(`User with id ${req.user.id} is not authorized to update the note`, 401));
    }

    const getNote = await NOTE.findById(req.body.noteId);

    if (!getNote) {
        return next(new ErrorResponse(`Note you are trying to subscribe not found`, 404));
    }

    let getExpiryDate;
    if (getNote.subscription == 'free') {
        getExpiryDate = getNote.endDate;
    } else {
        const subscriptionDetails = {
            date: req.body.subscriptionDate,
            subscriptionFor: 'note',
            noteId: req.body.noteId,
            amountPaid: req.body.amountPaid,
            subscribedByUserId: req.params.id,
            createdByUserId: req.user.id
        }
        createSubscription = await SUBSCRIPTION.create(subscriptionDetails);
        const expireDate = new Date();
        expireDate.setDate(expireDate.getDate() + getNote.validity);
        expireDate.setUTCHours(0, 0, 0, 0);
        getExpiryDate = expireDate;
    }

    const reqBody = {
        note: req.body.noteId,
        subscription: {
            date: req.body.subscriptionDate,
            subscriptionId: req.body.subscriptionId ? createSubscription._id : null,
            expireDate: getExpiryDate
        }
    };

    if (studentWithNote.length == 0) {
        student = await STUDENT.findByIdAndUpdate(req.params.id,
            {
                $push: { noteSubscriptions: reqBody }
            }, {
            new: true,
            runValidators: true
        });
    } else {
        student = await STUDENT.findByIdAndUpdate(
            { _id: req.params.id, noteSubscriptions: { $elemMatch: { note: req.body.noteId } } },
            { $set: { 'noteSubscriptions.$[elem]': reqBody } },
            {
                arrayFilters: [{ 'elem.note': req.body.noteId }],
                new: true,
                runValidators: true
            },
        )
    }

    const subjectUnitPopulate = [
        {
            path: 'subject',
            model: SUBJECT,
            select: 'name archived '
        },
        {
            path: 'unit',
            model: UNIT,
            select: 'name archived '
        }
    ]

    const populateRefs = [
        {
            path: 'noteSubscriptions.note',
            select: 'subject subscription price activated archived validity isPdfAvailableFor',
            populate: subjectUnitPopulate
        },
        {
            path: 'noteSubscriptions.subscription.subscriptionId',
            select: 'amountPaid date subscribedByUserId subscriptionFor noteId'
        }
    ]

    student = await STUDENT.find({ _id: req.params.id }).populate(populateRefs[0]).populate(populateRefs[1]);
    res.status(200).json(student[0]);
});

// @desc        Start Test
// @route       PUT /api/v1/students/:id/test/:testId/start
// @access      Student
exports.startTest = asyncHandler(async (req, res, next) => {

    let student = await STUDENT.findById(req.params.id);

    if (!student) {
        return next(new ErrorResponse(`You are not authorized to start test`, 401));
    }

    const getSubscribedTestIds = [];
    student.testSubscriptions.forEach(item => {
        getSubscribedTestIds.push(item.test.toString());
    });

    if (getSubscribedTestIds.indexOf(req.params.testid) == -1) {
        return next(new ErrorResponse(`Test you are trying to start is not found`, 404));
    }

    const getTest = await TEST.findById(req.params.testid);

    if (!getTest) {
        return next(new ErrorResponse(`Test you are trying to start not found`, 404));
    }

    const startTestReqBody = {
        test: req.params.testid,
        student: req.params.id,
        startDate: req.body.startDate,
        createdByUserId: req.user.id
    };

    console.log('check req body for test', startTestReqBody);

    const createStartTest = await TESTHISTORY.create(startTestReqBody);

    console.log('check created test', createStartTest);

    student = await STUDENT.findByIdAndUpdate(req.params.id, {
        $addToSet: { testHistory: { $each: [createStartTest._id] } }
    }, {
        new: true,
        runValidators: true
    });

    const result = {
        startId: createStartTest._id
    }

    res.status(200).json(result);
});

// @desc        End Test
// @route       PUT /api/v1/students/:id/test/:testId/end
// @access      Student
exports.completeTest = asyncHandler(async (req, res, next) => {

    let student = await STUDENT.findById(req.params.id);

    if (!student) {
        return next(new ErrorResponse(`You are not authorized to start test`, 401));
    }

    const getSubscribedTestIds = [];
    student.testSubscriptions.forEach(item => {
        getSubscribedTestIds.push(item.test.toString());
    });

    if (getSubscribedTestIds.indexOf(req.params.testid) == -1) {
        return next(new ErrorResponse(`Test you are trying to complete is not found`, 404));
    }

    const checkTestHistory = await TESTHISTORY.find({ _id: req.body.startid });

    if (!checkTestHistory) {
        return next(new ErrorResponse(`Test is invalid`, 500));
    }

    if (checkTestHistory.completedDate !== undefined) {
        return next(new ErrorResponse(`Test is already completed.`, 500));
    }

    const getTest = await TEST.findById(req.params.testid);

    if (!getTest) {
        return next(new ErrorResponse(`Test you are trying to end not found`, 404));
    }
    const questions = await MCQ.find({ _id: { $in: getTest.questions } }).select(["answer", "type"]);

    let correctAnswerScore = 0;
    req.body.answers.forEach(item => {
        const getQuestion = questions.filter(quesItem => quesItem._id == item.qid)[0];
        if (getQuestion.type == 0) {
            if (getQuestion.answer.includes(item.ans[0].toString())) {
                correctAnswerScore += getTest.marks;
            } else {
                if (getTest.negativeMarks > 0) {
                    correctAnswerScore -= getTest.negativeMarks;
                }
            }
        } else {
            if (JSON.stringify(getQuestion.answer) == JSON.stringify(item.ans)) {
                correctAnswerScore += getTest.marks;
            } else {
                if (getTest.negativeMarks > 0) {
                    correctAnswerScore -= getTest.negativeMarks;
                }
            }
        }
    });

    const getQuestionsLength = getTest.questions.length;

    if (req.body.answers.length > getQuestionsLength) {
        return next(new ErrorResponse(`Score cannot be more than questions`, 500));
    }

    const startTestReqBody = {
        completedDate: req.body.completedDate,
        score: correctAnswerScore,
        answers: req.body.answers
    }

    const createStartTest = await TESTHISTORY.findByIdAndUpdate(req.body.startid, startTestReqBody, {
        new: true,
        runValidators: true
    });

    const result = {
        score: createStartTest.score
    }

    res.status(200).json(result);
});