'use strict';

/**
 * Module dependencies.
 */
var mongoose = require('mongoose'),
    Schema = mongoose.Schema;
var validation = require('../validation');

/**
 * Attendance Schema.
 */

var OneTimeEventSchema = new Schema({
    clientID: {
        type: Schema.Types.ObjectId, ref: 'Client'
    },
    title : {
        type : String,
        trim : true
    },
    programname: {
        type:  Schema.Types.ObjectId,
        ref: 'ProgramName'
       // required : validation.requiredvalidation
    },
    initiativename: {
        type: Schema.Types.ObjectId,
        ref: 'InitiativeLookup'
      //  required : validation.requiredvalidation
    },
    supplier: {
        type: Schema.Types.ObjectId,
        ref: 'Supplier',
    },
    regions: [{
        type: Schema.Types.ObjectId,
        ref: 'Region'
    }],
    expenses: {
        type: Number,
        trim: true,
        maxlength : validation.costlength,
        default :'',
    },
    startDate: {
        type: Date,
        trim: true,
        required : validation.requiredvalidation
    },
    endDate: {
        type: Date,
        trim: true,
        required : validation.requiredvalidation
    },
    startTime : {
        type:Date,
        trim:true
    },
    endTime : {
        type:Date,
        trim:true
    },
    isNftEmail: {
        type: Boolean,
        default: false
    },
    recipient : [
        {
            recipientName : { type: String, trim : true },
            recipientEmail : { type:String, trim : true }
        }
    ],
    participants : [
        {
            prcntID : { type: Schema.Types.ObjectId, ref: 'Participant' },
            prcntEmail : { type:String, trim : true }
        }
    ],
    oneTimeEventID: {
        type: Schema.Types.ObjectId,
        ref: 'TodoList'
    },
    desc: {
        type: String,
        trim: true,
        maxlength : validation.additionalnoteslength,
        default: ''
    },
    cancelEvent:{
        type : Boolean,
        default : false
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
    },
});

mongoose.model('OneTimeEvent', OneTimeEventSchema);
//var OneTimeEvent = mongoose.model('OneTimeEvent').schema;





