const mongoose = require('mongoose');


const StudentTestHistory = new mongoose.Schema({
    student: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'students'
    },
    test: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'tests'
    },
    answers: [{
        qid: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'mcqs'
        },
        ans: [String]
    }],
    startDate: Date,
    completedDate: Date,
    score: Number,
    result: String,
    percentage: Number,
    createdByUserId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'users'
    }
}, { timestamps: true, optimisticConcurrency: true });

module.exports = mongoose.model('testhistory', StudentTestHistory);