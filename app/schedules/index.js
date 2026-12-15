var _ = require('lodash'),
    asyn = require('async'),
    cron = require('node-cron'),
    config = require('../config'),
    ctrl = require('../controllers'),
    activityCtrl = require('../controllers/activity.server.controller'),
    emails = require('../controllers/email.server.controller'),
    logger = require('../logger'),
    sendGrid = require('sendgrid')(config.mailKey),
    path = require('path'),
    EmailTemplate = require('email-templates').EmailTemplate,
    templatesDir = path.resolve('./public', 'report_templates'),
    pdf = require('html-pdf'),
    moment = require('moment'),
    mongoose = require('mongoose'),
    InvoiceHistory = mongoose.model('InvoiceHistory'),
    Participant = mongoose.model('Participant'),
    Region = mongoose.model('Region');


module.exports = {

    accountExpiryReminder: function () {
        cron.schedule('0 30 23 1-31 * *', function () {
            ctrl.getExpiryUsers(function (err, expiryUsers) {
                if (err) {
                    logger.error("Error occurred when sending plan expiry email to user " + JSON.stringify(err));
                } else {
                    if (expiryUsers) {
                        expiryUsers.forEach(function (user) {
                            var mailObj = {};
                            mailObj.toaddress = user.email;
                            mailObj.cc = config.mailer.cc;
                            mailObj.subject = user.plan === 'freetrial' ? 'Your Munission Reentry trial is about to expire!' : 'Your Munission Reentry plan is about to expire!';
                            mailObj.firstName = user.firstName;
                            mailObj.lastName = user.lastName;
                            mailObj.expiryDate = user.expiryDate;
                            mailObj.plan = user.plan;
                            mailObj.appName = config.app.title;
                            emails.sendEmail('PLAN_EXPIRY', mailObj);
                        });
                    }
                }
            });

        });
    },

    calendarNotification: function () {
        cron.schedule('0 0 23 1-31 * *', function () {
            ctrl.populateCalendarEmailDetails(function (err, ntfs) {
                if (err) {
                    logger.error("Error occurred during sending calendar notification email. " + JSON.stringify(err));
                } else {
                    _.forEach(ntfs, function (notify) {
                        if(!_.isEmpty(notify.receivers)){
                            populateAndSendEmail(notify, function (err, res) {
                                if (err || res.body.errors) {
                                    logger.error("Error occurred during sending calendar notification email. " + JSON.stringify(err));
                                    logger.error("sendgrid response : " + JSON.stringify(res.body.errors));
                                } else {
                                    logger.info("email sent successfully");
                                    logger.info("sendgrid response : " + JSON.stringify(res));
                                }
                            });
                        }
                    })
                }
            })

        });
    },

    participantActivityNotification: function () {
        cron.schedule('0 45 23 1-31 * *', function () {
            activityCtrl.papulatePartActivityDetails(function (err, docs) {
                if (err) {
                    logger.error("### ENTERED IN participant Activity Notification ERROR BLOCK ###");
                    logger.error("Error occurred when sending participant activity email " + JSON.stringify(err));
                } else {
                    logger.info("### ENTERED IN participant Activity Notification ELSE BLOCK ###");
                    if (docs) {
                        docs.forEach(function (doc) {
                            logger.info("### ENTERED IN participant Activity Notification ELSE -NESTED IF BLOCK ###");
                            var clientID = doc.clientID;
                            var userID = doc.userID;
                            var mailObj = {};
                            mailObj.toaddress = doc.email;
                            mailObj.subject = 'Recent Client Activity';
                            mailObj.firstName = doc.firstName;
                            mailObj.lastName = doc.lastName;
                            mailObj.participants = doc.participants;
                            emails.sendEmail('ACTIVITY', mailObj,clientID,userID );
                        });
                    }
                }
            });
        });
    },

    deteleOldParticipantActivities : function () {
        cron.schedule('0 55 23 1-31 * *', function () {
            activityCtrl.deteleOldParticipantActivities(function (err) {
                if (err) {
                    logger.error("Error occurred when deteleOldParticipantActivities " + JSON.stringify(err));
                }
            })
        });
    },
    paymentInvoice : function(){
        cron.schedule('0 5 6 23 * *', function(){
            var logo = path.resolve('./public/img/reentry_logo.png');
            var today = new Date();
            var invoiceDate = moment(new Date(today.getFullYear(), today.getMonth(), 23),'MM-DD-YYYY').format('MM-DD-YYYY');
            var dueDate = moment(new Date(today.getFullYear(), today.getMonth()+1, 1),'MM-DD-YYYY').format('MM-DD-YYYY');
            var monthYear = moment(new Date(today.getFullYear(), today.getMonth()+1, 1)).format('MMM YYYY');
            var monthName = moment(new Date(today.getFullYear(), today.getMonth()+1, 1)).format('MMMM');
            var subject = "Subscription Service – "+monthYear+" Invoice";

            ctrl.invoiceClients(function(err, docs){
                if(err){
                    logger.error("Error at paymentInvoice get invoiceClients cronJob method stack" + JSON.stringify(err));
                } else {
                    _.each(docs, function(doc){
                        var clientID = doc._id;
                        var userID = doc.userID;
                        var city = (doc.address)?(doc.address.city)?doc.address.city+", ":'':'';
                        var state = (doc.address)?(doc.address.state)?doc.address.state:'':'';
                        var zip = (doc.address)?(doc.address.zip)?doc.address.zip:'':'';
                        var data = {
                            logoPath : "file:///"+logo,
                            invoiceDate : invoiceDate,
                            dueDate  : dueDate,
                            orgName  : doc.clientName,
                            address1 :(doc.address)?(doc.address.address1)?doc.address.address1:'':'',
                            address2 : (doc.address)?(doc.address.address2)?doc.address.address2:'':'',
                            address3 : city +state+" "+ zip,
                            phone : doc.phone,
                            amount : "$"+ parseFloat(doc.price).toFixed(2),
                            monthName : monthName
                        };
                        var templatePath = 'invoice';
                        var template = new EmailTemplate(path.join(templatesDir, templatePath));
                        var fileName = "invoice-"+clientID+".pdf";
                        template.render(data, function (renderErr, results) {
                            if (renderErr) {
                                logger.error("Error at paymentInvoice template.render for ClientID- " + clientID + " Stack" + JSON.stringify(renderErr));
                            } else {
                                var options = {format: 'A4'};
                                pdf.create(results.html, options).toFile(path.resolve('./reports/' + fileName), function (createErr, pdfStream) {
                                    if (!_.isEmpty(createErr)) {
                                        logger.error("Error at paymentInvoice  pdf.create for ClientID- " + clientID + " Stack" + JSON.stringify(createErr));
                                    } else {
                                        //Send Mail:
                                        var attachments = [];
                                        attachments.push({filename : fileName, file : fileName, path : './reports/'+fileName});
                                        var mailObj = {};
                                        mailObj.toaddress = doc.email;
                                        mailObj.cc = config.mailer.cc;
                                        mailObj.subject = subject;
                                        mailObj.attachments = attachments;

                                        var invoiceHistory = new InvoiceHistory();
                                        invoiceHistory.clientID = clientID;
                                        invoiceHistory.clientName = doc.clientName;
                                        invoiceHistory.userID = userID;
                                        invoiceHistory.planID = doc.planID;
                                        invoiceHistory.address = doc.address;
                                        invoiceHistory.phone = doc.phone;
                                        invoiceHistory.email = doc.email;
                                        invoiceHistory.price = doc.price;
                                        invoiceHistory.invoiceDate = invoiceDate;
                                        invoiceHistory.dueDate = dueDate;
                                        invoiceHistory.created = today;
                                        invoiceHistory.save(function (err, invoice) {
                                            if(err){
                                                logger.error("Error at save invoice inside paymentInvoice for ClientID- " + clientID + " Stack" + JSON.stringify(err));
                                            }
                                        });

                                        emails.sendEmail("INVOICE", mailObj, clientID, userID);
                                    }
                                });
                            }
                        });

                    });
                }
            });
        });
    },
    lateNotice : function() {
        cron.schedule('0 5 6 05 * *', function(){
            ctrl.lateNoticeClients(function(err, docs){
                if(err) {
                    logger.error("Error at paymentInvoice get lateNoticeClients stack" + JSON.stringify(err));
                } else {
                    _.each(docs, function(doc){
                        var clientID = doc._id;
                        var userID = doc.userID;
                        var mailObj = {};
                        mailObj.toaddress = doc.email;
                        mailObj.cc = config.mailer.cc;
                        mailObj.subject = 'Payment Reminder';
                        emails.sendEmail("LATE_NOTICE", mailObj, clientID, userID);
                    });
                }
            });
        });
    },
    suspendNotice : function() {
        cron.schedule('0 5 6 10 * *', function(){
            ctrl.suspensionClients(function(err, docs){
                if(err) {
                    logger.error("Error at paymentInvoice get suspensionClients stack" + JSON.stringify(err));
                } else {
                    _.each(docs, function(doc){
                        var clientID = doc._id;
                        var userID = doc.userID;
                        var mailObj = {};
                        mailObj.toaddress = doc.email;
                        mailObj.cc = config.mailer.cc;
                        mailObj.subject = 'Subscription Service Suspended';
                        emails.sendEmail("SUSPEND_NOTICE", mailObj, clientID, userID);
                    });
                }
            });
        });
    },

    //For NNRJ client
    updateServiceRegion: function () {
        cron.schedule('0 0 1 * * *', function () {
            logger.error("UpdateServiceRegion updated start log");
            //Find service regions
            var clientID = mongoose.Types.ObjectId('5cc0e064e0db9f294e95644f');
            Region.find({clientID: clientID}, {_id: 1}, function (err, regions) {
                if (err) {
                    logger.error("Error at updateServiceRegion get regions stack" + JSON.stringify(err));
                } else if (_.isEmpty(regions)) {
                    logger.error("Error at updateServiceRegion get empty regions");
                } else {
                    var regionsSize = regions.length;
                    var serviceRegionCond = {
                        ["serviceRegions."+regionsSize]: { $exists: false}
                    }
                    Participant.update({
                        $and: [ {clientID: clientID}, serviceRegionCond]
                    }, {$set: {serviceRegions: regions}}, { multi: true}, function (err, serviceRegions) {
                        if (err) {
                            logger.error("Error at updateServiceRegion update service regions stack" + JSON.stringify(err));
                        } else {
                            logger.error("UpdateServiceRegion updated end log " + JSON.stringify(serviceRegions));
                        }
                    })
                }
            })
        });
    }
};

function populateAndSendEmail(notify, callback){
    try {
        var starTime = null;
        var endTime = null;
        formatAMPM(new Date(notify.startTime), notify.timeOffset, function (ampm) {
            starTime = ampm;
        });
        formatAMPM(new Date(notify.endTime), notify.timeOffset, function (ampm) {
            endTime = ampm;
        });

        var helper = require('sendgrid').mail;
        var fromEmail = new helper.Email('noreply@reentrysoftware.com');
        var toEmail = new helper.Email(notify.receivers.email);
        var subject = 'Reentry Notification - '+ notify.title;
        var htmlContent = '<p>'+'Date : Today'+'</br /><br />'+
            'Start At : '+starTime + '<br />'+
            'End At : '+endTime + '<br />'+
            'Notes : '+notify.notes + '<br />'
            +'</p>';

        var content = new helper.Content('text/html',htmlContent);
        var mail = new helper.Mail(fromEmail, subject, toEmail, content);
        mail.setSendAt(Math.floor(notify.notifDates) / 1000);

        var request = sendGrid.emptyRequest({
            method: 'POST',
            path: '/v3/mail/send',
            body: mail.toJSON()
        });

        sendRequest(request, function (err, res) {
           callback(err, res);
        })
    } catch (err){
        callback(err, null);
    }
}

//request to sendgrid api
function sendRequest(request, callback) {
    sendGrid.API(request, function (error, response) {
        callback(error, response);
    });
}

function formatAMPM(date, timeOffset, ampmCallback) {

    var evntDate  = new Date(date);
    var offset_time = parseInt(timeOffset);

    var tt = moment(evntDate).utcOffset(offset_time).format('HH:mm').split(':',2);
    var hours = parseInt(tt[0]);
    var minutes = parseInt(tt[1]);
    var ampm = hours >= 12 ? 'pm' : 'am';
    hours = hours % 12;
    hours = hours ? hours : 12; // the hour '0' should be '12'
    minutes = minutes < 10 ? '0'+minutes : minutes;
    var strTime = hours + ':' + minutes + ' ' + ampm;
    ampmCallback(strTime)
}