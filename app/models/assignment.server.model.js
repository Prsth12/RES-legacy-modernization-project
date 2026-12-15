'use strict';

/**
 * Module dependencies.
 */
var mongoose = require('mongoose'),
    Schema = mongoose.Schema;
var validation = require('../validation');
/**
 * Assignment Schema
 */
var AssignmentSchema = new Schema({

    clientID : {
        type:  Schema.Types.ObjectId, ref: 'Client'
    },
    initiativeID: {
        type:  Schema.Types.ObjectId,
        ref: 'Initiative',
        required : validation.requiredvalidation
    },
    /*initiative: {
        type:  Schema.Types.ObjectId,
        ref: 'InitiativeLookup',
        required : validation.requiredvalidation
    },
    supplier: {
        type:  Schema.Types.ObjectId,
        ref: 'Supplier',
        required : validation.requiredvalidation
    },
    track : {
        type: String,
        trim: true,
        required : validation.requiredvalidation
    },*/
    enrolldate: {
        type: Date,
        trim: true,
        default : null
        /*required : validation.requiredvalidation*/
    },
    enddate: {
        type: Date,
        trim: true,
        default : null
    },
    disenrolldate: {
        type: Date,
        trim: true,
        default : null
    },
    status: {
        type:  Schema.Types.ObjectId,
        ref: 'AssignmentStatus'
    },
    frequency: {
        type:  Schema.Types.ObjectId,
        ref: 'AssessmentFrequency'
    },
    customdate: {
        type: Date,
        trim: true,
        default : null
    },
    attendanceOrCompletionReq: {
        type: String,
        trim: true,
        /*maxlength : validation.lengthTwoHundred,*/
        default: ''
    },
    disenrollreason: {
        type: String,
        trim: true,
        maxlength : validation.noteslength,
        default: ''
    },
    description: {
        type: String,
        trim: true,
        maxlength : validation.noteslength,
        default: ''
    },
    cost : {
        type : Number
    },
    assignmentEventID: {
        type: Schema.Types.ObjectId,
        ref: 'TodoList'
    },
    region: {
        type: Schema.Types.ObjectId,
        ref: 'Region'
    },
    isRegionModified: {
        type: Boolean
    },
    regionHistoryID: {
        type: Schema.Types.ObjectId,
        ref: 'RegionHistory'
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

mongoose.model('Assignment', AssignmentSchema);