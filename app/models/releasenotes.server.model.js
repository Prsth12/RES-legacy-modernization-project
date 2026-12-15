'use strict';

/**
 * Module dependencies.
 */
var mongoose = require('mongoose'),
    Schema = mongoose.Schema;
var validation = require('../validation');

/**
 * Release Notes Schema
 *
 */

var ReleaseNotesSchema = new Schema({
    name:{
        type: String,
        trim: true
    },
    sprint:{
        type: String,
        trim: true
    },
    dateCompleted: {
        type: Date,
        trim: true
    },
    noteDescription: {
        type: String,
        trim: true
    },
    notes: [{
        moduleName: {
            type: String,
            trim: true
        },
        jiraNumber:{
            type: String,
            trim: true
        },
        description :{
            type: String,
            trim:true
        }
    }],
    hasMailSent: {
        type: Boolean,
        trim: true
    },
    hasPublish: {
        type: Boolean,
        trim: true
    }
});

mongoose.model('ReleaseNotes', ReleaseNotesSchema);
var ReleaseNotes = mongoose.model('ReleaseNotes').schema;
