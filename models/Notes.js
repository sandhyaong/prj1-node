const mongoose = require('mongoose');

const NotesSchema = new mongoose.Schema({
    subject: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'subjects',
        required: [true, 'Please select a Subject']
    },
    unit: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'units'
    },
    subunit: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'subunit'
    },
    createdByUserId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'users',
        required: true
    },
    lastModifiedByUserId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'users',
        required: true
    },
    lastModifiedBy: String,
    subscription: {
        type: String,
        default: 'free',
        enum: ['free', 'paid']
    },
    price: Number,
    isPdfAvailableFor: String,
    PDFName: String,
    archived: {
        type: Boolean,
        default: false
    },
    validity: Number,
    activated: {
        type: Boolean,
        default: false
    },
    startDate: {
        type: Date
    },
    endDate: {
        type: Date
    }
}, { timestamps: true });

NotesSchema.pre('save', function (next) {
    if (this.subscription === 'paid' && this.validity === undefined) {
        var err = new Error('Validity is required');
        next(err);
    }
    next();
});

module.exports = mongoose.model('notes', NotesSchema);