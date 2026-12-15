var _                   = require('lodash'),
    errorHandler        = require('../errors.server.controller.js'),
    mongoose            = require('mongoose'),
    ReleaseNotes        = mongoose.model('ReleaseNotes'),
    logger              = require('../../logger');

module.exports = {
    getAllReleaseNotes: function (req, res) {
        ReleaseNotes.find({name: {$exists: true}}, {
            name: 1,
            dateCompleted: 1,
            noteDescription: 1
        }, function (err, releaseNotes) {
            if (err) {
                logger.error("Error on getAllReleaseNotes for clientID " + req.session.clientID + " userID " + req.session.userID + " stack " + JSON.stringify(err));
                res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.json(releaseNotes);
            }
        });
    },

    viewReleaseNotes: function (req, res) {
        ReleaseNotes.findOne({_id: mongoose.Types.ObjectId(req.params.releasenoteID)},{}, function (err, releaseNote) {
            if (err) {
                logger.error("Error on viewReleaseNote for clientID " + req.session.clientID + " userID " + req.session.userID + " stack " + JSON.stringify(err));
                res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.status(200).json(releaseNote);
            }
        });
    }
};

