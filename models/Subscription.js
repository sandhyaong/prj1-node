const mongoose = require('mongoose');

const SubscriptionSchema = new mongoose.Schema({
    date: Date,
    subscriptionFor: String,
    testId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'tests'
    },
    noteId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'notes'
    },
    amountPaid: Number,
    subscribedByUserId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'students',
        required: true
    },
    createdByUserId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'users',
        required: true
    }
}, { timestamps: true });

module.exports = mongoose.model('subscriptions', SubscriptionSchema);