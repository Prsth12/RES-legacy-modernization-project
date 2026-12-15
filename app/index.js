var express = require('express'),
    config = require('./config'),

    init;


init = function () {

    config.mongodb();

    app = express();

    /*var apikey = require('./apikey');
    apikey.generateAPIKey();*/

    require('./logger');

    require('./middleware')(app);

    config.passport();

    var schedule = require('./schedules');
    // schedule.accountExpiryReminder();
    schedule.calendarNotification();
    // schedule.participantActivityNotification();
    schedule.deteleOldParticipantActivities();
    // schedule.paymentInvoice();
    // schedule.lateNotice();
    // schedule.suspendNotice();
    schedule.updateServiceRegion();

    app.listen(config.port, function () {
        var date = new Date();
        console.log('Reentry Application started in ' + config.port + ' - at ' + date.getDate() + '/' + (date.getMonth()+1) + '/' + date.getFullYear() + ' ' + date.getHours() + ':' + date.getMinutes());
    })
};

module.exports = init;
