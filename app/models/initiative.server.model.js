'use strict';

/**
 * Module dependencies.
 */
var mongoose = require('mongoose'),
    Schema = mongoose.Schema;
var validation = require('../validation');

/**
 * Initiative Schema
 */
var InitiativeSchema = new Schema({

    clientID : {
        type:  Schema.Types.ObjectId, ref: 'Client'
    },
    programname: {
        type:  Schema.Types.ObjectId, 
        ref: 'ProgramName',
        required : validation.requiredvalidation
    },
    initiativename: {
        type: Schema.Types.ObjectId,
        ref: 'InitiativeLookup',
        required : validation.requiredvalidation
    },
    track: {
        type: String,
        trim: true,
        required : validation.requiredvalidation,
        match : validation.regexpRestrictSpecialChar
    },
    gdSource: [{
        type: Schema.Types.ObjectId,
        ref: 'GDSources'
        /*required : validation.requiredvalidation*/
    }],
    location: {
        type: String,
        trim: true,
        maxlength : validation.addresslength,
        default: ''
    },
    regions: [{
        type: Schema.Types.ObjectId,
        required: validation.requiredvalidation,
        ref: 'Region'
    }],
    startDate:{
        type:Date,
        trim:true,
        /*required : validation.requiredvalidation*/
    },
    endDate:{
        type:Date,
        trim:true,
        /*required : validation.requiredvalidation*/
    },
    programContactName: {
        type: String,
        trim: true,
        match : validation.regexpName,
        maxlength : validation.namelength,
        default: ''
    },

    phone: [{
        phoneNum: {
            type: String,
            trim: true,
            match : validation.regexpPhone
        },
        phoneType: {
            type: String,
            trim: true
        }
    }],
    email: {
        type: String,
        trim: true,
        match : validation.regexpEmail,
        default: ''
    },
    desc: {
        type: String,
        trim: true,
        maxlength : validation.noteslength,
        default: ''
    },
    cost: {
        type: Number,
        trim: true,
        maxlength : validation.costlength,
        required : validation.requiredvalidation
    },
    totalCost: {
        type: Number,
        trim: true,
        maxlength : validation.costlength,
    },
    hasAdditionalCost: {
        type: String,
        trim: true
    },
    additionalCost:
    {
        need:{
            type: String,
            trim: true
        },
        amount:{
            type: Number,
            trim: true
        }
    },
    capacity: {
        type: Number,
        trim: true,
        required : validation.requiredvalidation
    },
    availableCapacity: {
        type: Number,
        trim: true,
        default: 0
    },
    supplier: {
        type: Schema.Types.ObjectId,
        ref: 'Supplier',
        required : validation.requiredvalidation
    },
    ismonthly: {
        type : Boolean,
        default : false
    },
    dayOfMonth: {
        type : String,
        default : false
    },

    occurrence : [{
        isActive : {
            type : Boolean,
            default : false
        },
        day : {
            type : String,
            trim : true
        },
        start : {
            type : String,
            trim : true,
            default : ''
        },
        end : {
            type : String,
            trim : true,
            default : ''
        },
        duration : {
            type : String,
            trim : true,
            default : ''
        }
    }],
    isContinuous: {
        type: Boolean,
    },
    isASAM: {
        type: Boolean,
    },
    ASAMLevels:[
        {
            type : String,
            trim : true
        }
    ],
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
    initiativeEventID: {
        type: Schema.Types.ObjectId,
        ref: 'TodoList'
    },
    hasProgramComponents: {
        type: Boolean
    },
    programComponents: [{
        courseTitle: {
            type: String,
            trim: true
        },
        hoursRequired: {
            type: Number
        }
    }]
});

InitiativeSchema.index({clientID : 1, initiativename : 1, supplier : 1, track : 1},{unique : true}, {dropDups : true});
mongoose.model('Initiative', InitiativeSchema);