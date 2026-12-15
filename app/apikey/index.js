var _               = require('lodash'),
    config          = require('../config'),
    logger          = require('../logger'),
    crypto          = require('crypto'),
    md5             = require('md5'),
    mongoose        = require('mongoose'),
    Client          = mongoose.model('Client');

module.exports = {

    generateAPIKey:function(){
        var key = md5('Dat@CN1rj@321!');
        Client.findOneAndUpdate({"clientName": "DCDevTeam"}, {$set: {"apisecretkey": key}}, function (err, client) {
            if (err) {
                logger.error('Error at update generateAPIKey');
            } else {
                console.log(md5('Dat@CN1rj@321!'));
                //updated successfully
            }
        });
    }
}