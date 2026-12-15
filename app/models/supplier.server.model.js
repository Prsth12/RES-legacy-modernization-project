'use strict';

/**
 * Module dependencies.
 */
var mongoose = require('mongoose'),
    Schema = mongoose.Schema;
var validation = require('../validation');

/**
 * Supplier Schema
 *
 */

var SupplierSchema = new Schema({
    clientID : {
        type:  Schema.Types.ObjectId, ref: 'Client'
    },
    name:{
        type:String,
        trim:true,
        default:''
    },
    email: {
        type: String,
        trim: true,
        match : validation.regexpEmail,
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
    url:{
        type:String,
        trim:true,
        default:''
    },
    taxid:{
        type:String,
        trim:true,
        default:''
    },
    address1: {
        type: String,
        trim: true,
        /*required : validation.requiredvalidation,*/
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
       /* required : validation.requiredvalidation,*/
        match : validation.regexpName,
        maxlength : validation.citylength
    },
    state: {
        type:  Schema.Types.ObjectId,
        trim: true,
        ref: 'State'
       /* required : validation.requiredvalidation*/
    },
    zip: {
        type: String,
        trim: true,
       /* required : validation.requiredvalidation,*/
        match: validation.regexpZip
    },
    county:{
        type:String,
        trim:true
    },
    regions: [{
        type: Schema.Types.ObjectId,
        ref: 'Region'
    }],
    regionUpdated:{type: Boolean},
    structure:{
        type:String,
        trim:true,
        default:''
    },
    services:[{
        type:  Schema.Types.ObjectId,
        ref:'ProgramName'
    }],
    description:{
        type:String,
        trim:true,
        default:''
    },
    classification:[{
        type:String,
        trim:true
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
// SupplierSchema.index({ clientID: 1, name: 1}, { unique: true,collation: { locale: 'en', strength: 2} }, {dropDups : true});
mongoose.model('Supplier', SupplierSchema);
