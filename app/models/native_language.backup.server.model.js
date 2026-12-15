'use strict';

/**
 * Module dependencies.
 */
var mongoose = require('mongoose'),
    Schema = mongoose.Schema;

var NativeLanguageBackupSchema = new Schema({
    nativeLangCode: {
        type: String,
        trim: true,
        default: ''
    },
    nativeLangDesc: {
        type: String,
        trim: true,
        default: ''
    }
});
mongoose.model('NativeLanguageBackup', NativeLanguageBackupSchema);