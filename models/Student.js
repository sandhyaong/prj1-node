const mongoose = require('mongoose');

const StudentSubscriptionSchema = new mongoose.Schema({
    date: Date,
    expireDate: Date,
    status: String,
    subscriptionId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'subscriptions'
    }
});

const StudentSchema = new mongoose.Schema({
    account: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'users'
    },
    testSubscriptions: [{
        test: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'tests'
        },
        subscription: StudentSubscriptionSchema
    }],
    noteSubscriptions: [{
        note: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'notes'
        },
        subscription: StudentSubscriptionSchema
    }],
    testHistory: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'testhistory'
    }]
}, { timestamps: true, autoIndex: false });

module.exports = mongoose.model('students', StudentSchema);