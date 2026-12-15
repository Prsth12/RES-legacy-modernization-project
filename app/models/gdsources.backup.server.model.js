'use strict';

var mongoose = require('mongoose'),
    Schema = mongoose.Schema;

var GDSourcesBackupSchema = new Schema({
    gdSourceDesc: {
        type: String,
        trim: true
    }
});

mongoose.model('GDSourcesBackup', GDSourcesBackupSchema);