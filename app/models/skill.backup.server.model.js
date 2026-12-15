'use strict';

/**
 * Module dependencies.
 */
var mongoose = require('mongoose'),
    Schema = mongoose.Schema;


/**
 * SkillsetLookup Schema
 */
var SkillsSetBackupSchema = new Schema({
    ssetCode: {
        type: String,
        trim: true

    },
    ssetDesc: {
        type: String,
        trim: true

    }
});

mongoose.model('SkillsSetBackup', SkillsSetBackupSchema);
