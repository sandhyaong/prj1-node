const mongoose = require('mongoose');

const UnitSchema = new mongoose.Schema({
    name: {
        type: String,
        trim: true,
        required: [true, 'Please add Unit name'],
        unique: true
    },
    subjectIds: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'subjects',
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

module.exports = mongoose.model('units', UnitSchema);