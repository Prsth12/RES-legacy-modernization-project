'use strict';

/**
 * Module dependencies.
 */
var mongoose = require('mongoose'),
    Schema = mongoose.Schema;
var validation = require('../validation');

/**
 * Employment Schema
 */
var EmploymentSchema = new Schema({

    jobtitle: {
        type: String,
        trim: true,
        required : validation.requiredvalidation,
        maxlength : validation.namelength
    },
    jobdesc: {
        type: String,
        trim: true,
        default: ''
    },
    jobcode: {
        type:  Schema.Types.ObjectId, ref: 'JobCode',
        required : validation.requiredvalidation
    },
    startdate: {
        type: Date,
        trim: true,
        required : validation.requiredvalidation
    },
    wage: {
        type: String,
        trim: true,
        required : validation.requiredvalidation,
        maxlength : validation.lengthfifteen
    },
    hasPromotionOrWage: {
        type: Boolean
    },
    newjob: {
        jobtitle: {
            type: String,
            trim: true
        },
        wage: {
            type: String,
            trim: true
        },
        details: {
            type: String,
            trim: true
        }
    },
    avgHours: {
        type: Number,
        trim: true,
        default: 0
    },
    emptype: {
        type:  Schema.Types.ObjectId,
        trim: true,
        ref: 'EmploymentType',
        required : validation.requiredvalidation
    },
    enddate: {
        type: Date,
        trim: true
    },
    empDuration:{
        type : String,
        trim : true
    },
    employer: {
        /*type:  Schema.Types.ObjectId,
        ref: 'Employer',*/
        type : String,
        trim : true,
        required : validation.requiredvalidation,
        maxlength : validation.lengthOneFifty
    },
    supervisorname: {
        type: String,
        trim: true,
        required : validation.requiredvalidation,
        match : validation.regexpName,
        maxlength : validation.namelength
    },
    phone: {
        type: String,
        trim: true,
        required : validation.requiredvalidation,
        match : validation.regexpPhone
    },
    isEmployed: {
        type: String,
        trim: true,
        required : validation.requiredvalidation
    },
    termination: {
        type: String,
        trim: true,
        default: ''
    },
    leavingreason: {
        type: String,
        trim: true,
        maxlength : validation.noteslength,
        default: ''
    },
    address1: {
        type: String,
        trim: true,
        required : validation.requiredvalidation,
        maxlength : validation.addresslength
    },
    address2: {
        type: String,
        trim: true,
        maxlength : validation.addresslength,
        default: ''
    },
    city: {
        type: String,
        trim: true,
        required : validation.requiredvalidation,
        match : validation.regexpName,
        maxlength : validation.citylength
    },
    state: {
        type:  Schema.Types.ObjectId,
        trim: true,
        ref: 'State',
        required : validation.requiredvalidation
    },
    zip: {
        type: String,
        trim: true,
        required : validation.requiredvalidation,
        match : validation.regexpZip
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



mongoose.model('Employment', EmploymentSchema);