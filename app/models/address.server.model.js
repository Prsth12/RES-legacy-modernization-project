'use strict';

/**
 * Module dependencies.
 */
var mongoose = require('mongoose'),
    Schema = mongoose.Schema;
var validation = require('../validation');

/**
 * Participant Address Schema
 *
 */

var ParticipantAddressSchema = new Schema({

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
    address1: {
        type: String,
        trim: true,
        maxlength : validation.address1length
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
        match : validation.regexpName,
        maxlength : validation.addresslength
    },
    state: {
        type:  Schema.Types.ObjectId,
        trim: true,
        ref: 'State'
    },
    zip: {
        type: String,
        trim: true,
        match : validation.regexpZip

    },
    residencetype: {
        type:  Schema.Types.ObjectId,
        trim: true,
        ref: 'ResidenceType'
    },
    currentSupplier:{
        type: String,
        trim: true,
        default: ''
    },
    residenceSupplier:{
        type:  Schema.Types.ObjectId,
        trim: true,
        ref: 'Supplier',
    },
    email: {
        type: String,
        trim: true,
        match : validation.regexpEmail,
        default: ''
    },
    country: {
        type: String,
        trim: true,
        match : validation.regexpName,
        maxlength : validation.namelength,
        default: ''
    },
    region: {
        type: Schema.Types.ObjectId,
        trim: true,
        ref: 'Region'
    },
    isCurrent: {
        type:Boolean,
        trim: true,
        default:false
    },
    monthlyRent : {
        type:String,
        trim: true,
        default: ''
    },
    moveIn : {
        type:Date,
        trim: true
    },
    moveOut : {
        type:Date,
        trim: true,
        default:null
    },
    residenceTime : {
        type:String
    },
    created : {
        type : Date,
        trim : true
        //default : new Date() this affects the participnats created date if we want to update created field of participant, then  we remove this comment only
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

mongoose.model('ParticipantAddress', ParticipantAddressSchema);