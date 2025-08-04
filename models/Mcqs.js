const slugify = require('slugify');
const mongoose = require('mongoose');

const MCQs = new mongoose.Schema({
    name:{
        type:String
    },
    subject: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'subjects',
        required: [true, 'Please select a Subject'],
    },
    unit: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'units',
        required: [true, 'Please select a Unit']
    },
    subunit: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'subunit',
    },
    // slug: {
    //     type: String,
    //     unique: true,
    //     trim: true
    // },
    questionDescription: {
        type: String,
        required: [true, 'Please add Question description']
    },
    questionImage: {
        type: Boolean,
        default: false
    },
    type: {
        type: String,
        required: true,
        enum: ['0', '1']
    },
    answer: {
        type: [String],
        required: true
    },
    flagError: {
        type: Boolean,
        default: false
    },
    optionGroup: [{
        option: {
            type: String,
            required: true
        }
    }, { strict: false }],
    testIds: {
        type: [mongoose.Schema.Types.ObjectId],
        ref: 'tests'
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
    explanation: String,
    explanationImage: {
        type: Boolean,
        default: false
    },
    explanationImageName: String,
    questionImageName: String,
    comments: {
        type: String,
        maxlength: [100, 'Comments can not be more than 100 characters']
    },
    archived: {
        type: Boolean,
        default: false
    }
}, { timestamps: true });

// MCQs.pre('save', function (next) {
//     this.slug = slugify(this.questionDescription, { lower: true });
//     next();
// });

module.exports = mongoose.model('mcqs', MCQs);