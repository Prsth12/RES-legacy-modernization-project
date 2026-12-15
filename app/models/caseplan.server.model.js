'use strict';

/**
 * Module dependencies.
 */
var mongoose = require('mongoose'),
    Schema = mongoose.Schema;
var validation = require('../validation');
/**
 * Caseplans Schema
 */
var CasePlanSchema = new Schema({

    clientID : {
        type:  Schema.Types.ObjectId,
        trim: true,
        ref: 'Client'
    },
    participantID : {
        type:  Schema.Types.ObjectId,
        trim: true,
        required : validation.requiredvalidation,
        ref: 'Participant'
    },
    creationDate : {
        type: Date,
        trim: true
    },
    timeSpent: {
        type: String,
        trim: true,
    },
    directServices : [{
            type: String, trim: true
        }],
    otherDirectServices : [{
        type:  Schema.Types.ObjectId,
        ref: 'IDService'
    }],
    cplanGoals:[{
        goalID: {
            type:Schema.Types.ObjectId ,
            trim: true
        },
        outcomeID: {
            type: Schema.Types.ObjectId,
            trim: true
        },
        measurables: {
            type: String,
            trim: true
        },
        timelineNumber: {
            type: Number,
        },
        timeline: {
            type: String,
            trim: true
        },
        timelineDate: {
            type: Date,
            trim: true
        },
        goalEventID: {
            type: Schema.Types.ObjectId,
            ref: 'TodoList'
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
    }],
    actionPlans : [{
       need :{
           type: String,
           trim: true
       },
        action :{
           type: String,
           trim: true
        },
        comments : {
            type: String,
            trim: true
        },
        fuDate : {
            type : Date,
            trim : true
        },
        fuNotes : {
            type: String,
            trim: true
        },
        followupEventID: {
            type: Schema.Types.ObjectId,
            ref: 'TodoList'
        },
    }],
    sltNeeds : [{
        type: String, trim: true
    }],
    sltPlans : [{
        problem : {
            type: String,
            trim: true
        },
        goal : {
            type: String,
            trim: true
        },
        stPlan : {
            type: String,
            trim: true
        },
        stTimeline :{
            type: String,
            trim: true
        },
        stResult : {
            type: String,
            trim: true
        },
        stfuDate : {
            type : Date,
            trim : true
        },
        stfuComments :{
            type: String,
            trim: true
        },
        ltPlan : {
            type: String,
            trim: true
        },
        ltTimeline :{
            type: String,
            trim: true
        },
        ltResult : {
            type: String,
            trim: true
        },
        ltfuDate : {
            type : Date,
            trim : true
        },
        ltfuComments :{
            type: String,
            trim: true
        }
    }],
    sasComments : {
        type: String,
        trim: true
    },
    cicConcerns : {
        type: String,
        trim: true
    },
    cicResponse : {
        type: String,
        trim: true
    },
    isFinSupportReq : {
        type : Boolean,
        trim : true
    },
    financialNeeds : [{
        amountNeed : {
            type: String,
            trim: true
        },
        reason : {
            type: String,
            trim: true
        },
        source : {
            type: String,
            trim: true
        },
        date : {
            type : Date,
            trim : true
        }
    }],
    rpoComments : {
        type: String,
        trim: true
    },
    followupLogs : [{
        date : {
            type : Date,
            trim : true
        },
        user : {
            type:  Schema.Types.ObjectId,
            ref: 'User'
        },
        reason : {
            type: String,
            trim: true
        },
        action : {
            type: String,
            trim: true
        }
    }],
    // Client-specific: LINC requires a separate followUpNotes array (timestamped notes)
    followUpNotes: [{
        note: { type: String, trim: true },
        createdAt: { type: Date, trim: true },
        createdBy: { type: String, trim: true }
    }],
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

mongoose.model('Caseplan', CasePlanSchema);