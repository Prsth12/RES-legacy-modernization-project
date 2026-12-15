'use strict';

var mongoose = require('mongoose'),
    Schema = mongoose.Schema;

var IndServicePlanStepSchema = new Schema({
    need: {
        type: String,
        trim: true
    },
    help: {
        type: String,
        trim: true
    },
    progress: {
        type: String,
        trim: true
    }
});

var IndServicePlanSchema = new Schema({
    clientID: {
        type: Schema.Types.ObjectId,
        ref: 'Client'
    },
    participantID: {
        type: Schema.Types.ObjectId,
        ref: 'Participant'
    },
    formAction: {
        type: String,
        trim: true,
        default: 'Initial'
    },
    contactType: {
        type: String,
        trim: true
    },
    parentSkillDev: {
        goal: {
            type: String,
            trim: true
        },
        toBeCompletedBy: Date,
        steps: [IndServicePlanStepSchema]
    },
    effectiveCoParent: {
        goal: {
            type: String,
            trim: true
        },
        toBeCompletedBy: Date,
        steps: [IndServicePlanStepSchema]
    },
    employment: {
        goal: {
            type: String,
            trim: true
        },
        toBeCompletedBy: Date,
        steps: [IndServicePlanStepSchema]
    },
    education: {
        goal: {
            type: String,
            trim: true
        },
        toBeCompletedBy: Date,
        steps: [IndServicePlanStepSchema]
    },
    domesticViolence: {
        goal: {
            type: String,
            trim: true
        },
        toBeCompletedBy: Date,
        steps: [IndServicePlanStepSchema]
    },
    childSupport: {
        goal: {
            type: String,
            trim: true
        },
        toBeCompletedBy: Date,
        steps: [IndServicePlanStepSchema]
    },
    officeData: {
        completedBy: {
            type: String,
            trim: true
        },
        completedDate: Date,
        timeFrame: {
            type: String,
            trim: true
        }
    },
    created: Date,
    updated: Date,
    createdBy: {
        type: Schema.Types.ObjectId,
        ref: 'User'
    },
    updatedBy: {
        type: Schema.Types.ObjectId,
        ref: 'User'
    }
});

mongoose.model('IndServicePlan', IndServicePlanSchema);