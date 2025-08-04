const mongoose = require('mongoose');

const SubUnitSchema = new mongoose.Schema({
    name: {
        type: String,
        trim: true,
        required: [true, 'Please add Subunit name'],
        unique: true
    },
    subjectIds: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'subjects',
        required: true
    }],
    unitIds: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'units',
        required: true
    }],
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
    }
}, { timestamps: true });

module.exports = mongoose.model('subunit', SubUnitSchema);