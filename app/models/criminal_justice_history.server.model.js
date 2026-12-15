'use strict';

var mongoose = require('mongoose'),
    Schema = mongoose.Schema;
var validation = require('../validation');

var CriminaljusticehistorySchema = new Schema({
    crimetype: {
        type: String,
        trim: true,
        required : validation.requiredvalidation
    },
    againstPersons: {
        type: String,
        trim: true,
        default: ''
    },
    violent: {
        type: String,
        trim: true,
        default: ''
    },
    nonviolent: {
        type: String,
        trim: true,
        default: ''
    },
    againstProperty: {
        type: String,
        trim: true,
        default: ''
    },
    inchoateCrime: {
        type: String,
        trim: true,
        default: ''
    },
    statutoryCrime: {
        type: String,
        trim: true,
        default: ''
    },
    offensedate: {
        type: Date,
        trim: true,
        required : validation.requiredvalidation
    },
    cddate: {
        type: Date,
        trim: true
    },
    sentence: {
        type: String,
        trim: true
    },
    assignedFacility: {
        type: String,
        trim: true,
        match : validation.regexpName,
        maxlength : validation.namelength,
        default: ''
    },
    facilityduration: {
        type: String,
        trim: true,
        maxlength : validation.namelength,
        default: ''
    },
    supervision: {
        type: String,
        trim: true
    },
    supervisionlevel: {
        type: String,
        trim: true
    },
    probationOfficer: {
        userID: {
            type:  Schema.Types.ObjectId,
            ref: 'User'
        },
        roleID :{
            type: Schema.Types.ObjectId,
            ref: 'Role'
        }
    },
    probationduration: {
        type: String,
        trim: true,
        maxlength : validation.namelength,
        default: ''
    },
    specificConditions: {
        type: String,
        trim: true,
        maxlength : validation.noteslengthhealth,
        default: ''
    },
    defermentPeriod: {
        type: String,
        trim: true,
        maxlength : validation.addresslength,
        default: ''
    },
    programDetails: {
        type: String,
        trim: true,
        maxlength : validation.noteslengthhealth,
        default: ''
    },
    crime: {
        type: String,
        trim: true,
        required : validation.requiredvalidation
    },
    status: {
        type: String,
        trim: true,
        required : validation.requiredvalidation
    },
    addstatus : [{
        type: String, trim: true
    }],
    sexOffenderInfo: {
        type: String,
        trim: true
    },
    courtDates : [Date],
    notes: {
        type: String,
        trim: true,
        maxlength : validation.additionalnoteslength,
        default: ''
    },
    incarcerationdate: {
        type: Date,
        trim: true
    },
    esmtReleaseDate: {
        type: Date,
        trim: true
    },
    probationdate: {
        type: Date,
        trim: true
    },
    endOfPrbOrPrlDate: {
        type: Date,
        trim: true
    },
    created : {
        type : Date,
        trim : true
    },
    createdBy : {
        type:  Schema.Types.ObjectId,
        ref: 'User'
    },
    updated : {
        type : Date,
        trim : true
    },
    updatedBy : {
        type:  Schema.Types.ObjectId,
        ref: 'User'
    }
});

mongoose.model('Criminaljusticehistory', CriminaljusticehistorySchema);

