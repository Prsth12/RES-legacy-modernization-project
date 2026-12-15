'use strict';

/**
 * Module dependencies.
 */
var mongoose = require('mongoose'),
    Schema = mongoose.Schema;
var validation = require('../validation');

var AdhocServiceTypeSchema = new Schema({
    clientID: {
        type: Schema.Types.ObjectId, ref: 'Client'
    },

    serviceType: {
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

AdhocServiceTypeSchema.index({clientID: 1, serviceType: 1}, {unique: true}, {dropDups: true});
mongoose.model('AdhocServiceType', AdhocServiceTypeSchema);