'use strict';

/**
 * Module dependencies.
 */
var mongoose = require('mongoose'),
    Schema = mongoose.Schema;


/**
 * Assignment Status Lookup Schema
 */
var AssignmentStatusSchema = new Schema({
    clientID : {
        type:  Schema.Types.ObjectId, ref: 'Client'
    },
    assignmentstatusCode: {
        type: String,
        trim: true,
        default: ''
    },
    assignmentstatusDesc: {
        type: String,
        trim: true,
        default: ''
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

AssignmentStatusSchema.index({clientID : 1, assignmentstatusDesc : 1}, {unique : true}, {dropDups : true});
mongoose.model('AssignmentStatus', AssignmentStatusSchema);