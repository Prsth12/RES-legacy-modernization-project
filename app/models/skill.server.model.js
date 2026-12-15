'use strict';

/**
 * Module dependencies.
 */
var mongoose = require('mongoose'),
    Schema = mongoose.Schema;
var validation = require('../validation');

var SkillsSetSchema = new Schema({
    clientID: {
        type: Schema.Types.ObjectId, ref: 'Client'
    },
    ssetCode: {
        type: String,
        trim: true

    },
    ssetDesc: {
        type: String,
        trim: true,
        match: validation.regexpLookup,
        maxlength: validation.lookuplength
    },
    created: {
        type: Date,
        trim: true
    },
    createdBy: {
        type: Schema.Types.ObjectId,
        ref: 'User'
    },
    updated: {
        type: Date,
        trim: true
    },
    updatedBy: {
        type: Schema.Types.ObjectId,
        ref: 'User'
    }
});

SkillsSetSchema.index({clientID: 1, ssetDesc: 1}, {unique: true}, {dropDups: true});
mongoose.model('SkillsSet', SkillsSetSchema);