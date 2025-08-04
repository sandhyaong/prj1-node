const slugify = require('slugify');
const mongoose = require('mongoose');

const Tests = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Please add test name'],
        unique: true,
        trim: true,
        maxlength: [50, 'Name can not be more than 50 characters']
    },
    slug: String,
    time: {
        type: Number,
        required: [true, 'Please add time']
    },
    marks: {
        type: Number,
        required: [true, 'Please add Marks']
    },
    negativeMarks: {
        type: Number,
        default: 0,
        required: [true, 'Please add Marks']
    },
    instructions: {
        type: String,
        required: [true, 'Please add a name']
    },
    subject: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'subjects',
    },
    unit: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'units',
    },
    subunit: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'subunit'
    },
    questions: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'mcqs',
        required: [true, 'Please add a question']
    }],
    subscription: {
        type: String,
        enum: ['free', 'paid']
    },
    price: Number,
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
    archived: {
        type: Boolean,
        default: false
    },
    activated: {
        type: Boolean,
        default: false
    },
    startDate: {
        type: Date
    },
    endDate: {
        type: Date
    },
    validity: Number
}, { timestamps: true });

Tests.pre('save', function (next) {
    if (this.subscription === 'paid' && this.validity === undefined) {
        var err = new Error('Validity is required');
        next(err);
    }
    this.slug = slugify(this.name, { lower: true });
    next();
});

module.exports = mongoose.model('tests', Tests);