'use strict';

/**
 * Module dependencies.
 */
var mongoose = require('mongoose'),
    Schema = mongoose.Schema;

/**
 * Custom Report Mapping Schema
 *
 */


var ReportMappingSchema = new Schema({

    category:{
        type:String,
        trim:true,
        default:''
    },
    subCategory:{
        type:String,
        trim:true,
        default:''
    },
    fields:[{
        field: {
            type: String,
            trim: true,
            default: ''
        },
        displayText: {
            type: String,
            trim: true,
            default: ''
        }
    }],
    order:{
        type:Number
    }
});

mongoose.model('ReportMapping', ReportMappingSchema);


