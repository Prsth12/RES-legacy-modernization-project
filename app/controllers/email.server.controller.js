var nodemailer 			= require('nodemailer'),
	path 				= require('path'),
    mongoose            = require('mongoose'),
	EmailTemplate 		= require('email-templates').EmailTemplate,
	templatesDir 		= path.resolve('./public','email_templates'),
	EmailLog			= mongoose.model('EmailLog'),
	config				= require('../../app/config'),
	logger				= require('../logger'),
    async               = require('async'),
    fs                  = require("fs"),
    sendGrid            = require('sendgrid')(config.mailKey);


process.env.NODE_TLS_REJECT_UNAUTHORIZED = "0";

var populateAndSendEmail = function (templatePath, content, clientID, userID) {
    var template = new EmailTemplate(path.join(templatesDir, templatePath));
    template.render(content, function (err, results) {
        if (err) {
            logger.error("Error in populating template " + JSON.stringify(err));
            return 'error in populating email template';
        } else {
            //content.cc = (templatePath === 'payment_invoice')?config.mailer.cc:'';
            content.cc = content.cc ? content.cc : '';
            var emlog = new EmailLog({
                clientID: mongoose.Types.ObjectId(clientID),
                userID: mongoose.Types.ObjectId(userID),
                type: templatePath,
                from: content.fromaddress || 'Reentry Software <noreply@reentrysoftware.com>',
                to: content.toaddress,
                cc : content.cc,
                subject: content.subject,
                content: results,
                status: 'Pending',
                attachments: content.attachments ||[],
                created: new Date()
            });
            emlog.save(function (err, doc) {
                    logger.info("### 1. ENTERED IN Save METHOD ### "+ "CLIENT ID="+  clientID + "/ USER ID=" + userID );
                if (err) {
                    logger.error("### 2. ENTERED IN Save method ERROR BLOCK ### " + "CLIENT ID =" +clientID +"/ USER ID="+ userID );
                    logger.error("Error occurred while saving email log for " + templatePath + " email " + JSON.stringify(err));
                    //Send email even if it is not stored in email logs
                    deliverEmail(content.fromaddress, content.toaddress, content.cc, content.subject, results,content.attachments, function (err, result) {
                        logger.error("### 3. ENTERED IN Save method ERROR BLOCK/deliverEmail ###" +  "CLIENT ID =" +clientID +"/ USER ID="+ userID);
                        if (err) {
                            logger.error("### ENTERED IN Save method ERROR BLOCK/deliverEmail/ERROR PART ###");
                            logger.error("Error occurred while sending " + templatePath + " email " + JSON.stringify(err));
                            return 'error in sending email';
                        } else {
                            logger.error("### 4. ENTERED IN Save method ERROR BLOCK/deliverEmail/ELSE PART ###" +  "CLIENT ID=" +clientID +"/ USER ID="+ userID);
                            return result.response;
                        }
                    });
                } else {
                    logger.info("1.1### ENTERED IN Save METHOD-MAIN ELSE BLOCK ###" +  "CLIENT ID =" +clientID +"/ USER ID ="+ userID );
                    deliverEmail(content.fromaddress, content.toaddress, content.cc, content.subject, results, content.attachments, function (err, result) {
                        logger.info("1.2 ### ENTERED IN Save METHOD DELEIVER EMAIL BLOCK ###" +clientID +"$$$"+ userID );
                        if (err) {
                            logger.error("### ENTERED IN Save METHOD DELEIVER EMAIL BLOCK-INNER ERROR BLOCK ###");
                            logger.error("Error occurred while sending " + templatePath + " email " + JSON.stringify(err));
                            EmailLog.update({_id: mongoose.Types.ObjectId(doc._id)}, {$set: {'status': err.response,'updated': new Date()}}, function (err, res) {
                                if (err)
                                    logger.error("Email log update error for email log id " + doc._id);
                            });
                            /*if (err.responseCode > 400) {
                                retryEmail(doc._id);
                            }*/
                            return 'error in sending email';
                        } else {
                            logger.info("1.3 ### ENTERED IN Save METHOD DELEIVER EMAIL BLOCK-INNER ELSE BLOCK ###" +  "CLIENT ID=" +clientID +"/ USER ID="+ userID);
                            EmailLog.update({_id: mongoose.Types.ObjectId(doc._id)}, {$set: { 'status': result.response,'updated': new Date()}}, function (err, res) {
                                logger.info("### EXIT IN Save METHOD DELEIVER EMAIL BLOCK-INNER ELSE EmailLog-update FN ###");
                                if (err)
                                    logger.error("Email log update error for email log id " + doc._id);
                            });                            
                            return result.response;
                        }
                    });
                }
            });
        }
    });
};

exports.sendEmail = function(option, mailcontent, clientID, userID) {
	var message = '';
	if (option) {
		switch (option) {
			case 'EMAIL_VERIFICATION':
				message = populateAndSendEmail('email_verification',mailcontent, clientID, userID);
				break;
			case 'EMAIL_VERIFICATION_1':
				message = populateAndSendEmail('email_verification_1',mailcontent, clientID, userID);
				break;
			case 'FORGOT_PASSWORD':
				message = populateAndSendEmail('forgot_password',mailcontent, clientID, userID);
				break;
            case 'ACTIVATION':
                message = populateAndSendEmail('activation',mailcontent, clientID, userID);
                break;
            case 'RELEASENOTES':
                message = populateAndSendEmail('release_notes',mailcontent, clientID, userID);
                break;
			case 'RESET_PASSWORD_CONFIRM':
				message = populateAndSendEmail('reset_password_confirm',mailcontent, clientID, userID);
				break;
			case 'CONTACT_US':
				message = populateAndSendEmail('contact_us',mailcontent, clientID, userID);
				break;
			case 'PLAN_EXPIRY':
				message = populateAndSendEmail('plan_expiry',mailcontent, clientID, userID);
				break;
            case 'PAYMENT_STATUS':
                message = populateAndSendEmail('payment_status',mailcontent, clientID, userID);
                break;
            case 'REFERRAL':
                message = populateAndSendEmail('referral',mailcontent, clientID, userID);
                break;
            case 'CALENDAR_EVENT':
                message = populateAndSendEmail('calendar_event',mailcontent, clientID, userID);
                break;
            case 'ASSIGNEDTO_NOTIFICATION':
                message = populateAndSendEmail('assignedTo_nftn',mailcontent, clientID, userID);
                break;
            case 'ACTIVITY':
                message = populateAndSendEmail('activity',mailcontent, clientID, userID);
                break;
            case 'INVOICE':
                message = populateAndSendEmail('payment_invoice',mailcontent, clientID, userID);
                break;
            case 'LATE_NOTICE':
                message = populateAndSendEmail('late_notice',mailcontent, clientID, userID);
                break;
            case 'SUSPEND_NOTICE':
                message = populateAndSendEmail('suspend_notice',mailcontent, clientID, userID);
                break;
            case 'FAILURE_NOTICE':
                message = populateAndSendEmail('failure_notice',mailcontent, clientID, userID);
                break;
            case 'CAREERS':
                message = populateAndSendEmail('careers', mailcontent, clientID, userID);
                break;
            case 'SUPPORTTICKET':
                message = populateAndSendEmail('support_ticket',mailcontent,clientID,userID);
                break;
            case 'SIGN_UP':
                message = populateAndSendEmail('signup', mailcontent, clientID, userID);
                break;
            case 'ASSESSMENT':
                message = populateAndSendEmail('assessment_link',mailcontent, clientID, userID);
                break;
            case 'RESET_PASSWORD_VIA_SUPPORT':
                message = populateAndSendEmail('reset_password_via_support',mailcontent, clientID, userID);
                break;
            case 'TASK_ALLOCATION':
                message = populateAndSendEmail('task_allocate',mailcontent, clientID, userID);
                break;
            case 'ONE_TIME_EVENT':
                message = populateAndSendEmail('one_time_event',mailcontent, clientID, userID);
                break;
            case 'CANCEL_ONE_TIME_EVENT':
                message = populateAndSendEmail('cancel_one_time_event',mailcontent, clientID, userID);
                break;
			default:
				message = 'invalid email option';
		}
	} else {
		message = 'invalid email option';
	}
	return message;
};

function retryEmail(logID){

    async.retry({times: 2, interval: 5000},resendEmail.bind({logID:logID}),function(err,result){
        logger.info("### ENTERED IN retryEmail METHOD ###");
        if(err) {
            logger.error("### ENTERED IN retryEmail METHOD ELSE BLOCK ###");
            EmailLog.update({_id: mongoose.Types.ObjectId(logID)},{$set:{'status':JSON.stringify(err),'updated': new Date()}},function(err,res){
                if(err)
                    logger.error("Email log update error for email log id "+logID);
            });
        } else {
            logger.info("### ENTERED IN retryEmail METHOD ELSE BLOCK ###");
            EmailLog.update({_id: mongoose.Types.ObjectId(logID)},{$set:{'status':result.response,'updated': new Date()}},function(err,res){
                if(err)
                    logger.error("Email log update error for email log id "+logID);
            });
        }
    });

};

function resendEmail(callback) {
    logger.info("### ENTERED IN resendEmail METHOD ###");
    var logId = this.logID;
    EmailLog.findOne({_id: mongoose.Types.ObjectId(logId)}, {}, function (err, doc) {
        if (err) {
            logger.error("### ENTERED IN resendEmail METHOD ERROR BLOCK ###");
            callback(err, null);
        } else {
            logger.info("### ENTERED IN resendEmail METHOD ELSE BLOCK ###");
            deliverEmail(doc.from, doc.to, doc.cc, doc.subject, doc.content, function (err, result) {
                if (err) {
                    callback(err, null);
                } else {
                    callback(null, result);
                }
            });
        }

    });

};

function deliverEmail(from, to, cc, subject, content, attachments, callback) {
    logger.info("### ENTERED IN deliverEmail MAIN METHOD ###");
    /*var transporter = nodemailer.createTransport({
        service: config.mailer.options.service,
        auth: {
            user: config.mailer.options.auth.user,
            pass: config.mailer.options.auth.pass
        }
    });*/
    var helper = require('sendgrid').mail;
    var fromEmail = new helper.Email(from || 'Munission Reentry <noreply@reentrysoftware.com>');
    var toEmail = new helper.Email(to);
    var contents = new helper.Content('text/html',content.html);
    var mail = new helper.Mail(fromEmail, subject, toEmail, contents);
    if(cc){
        mail.personalizations[0].addCc(new helper.Email(cc));
    }
    if (subject == 'ReEntry-SignUp'){
        mail.personalizations[0].addTo(new helper.Email(config.mailer.toAddress1));
        mail.personalizations[0].addTo(new helper.Email(config.mailer.toAddress2));
        mail.personalizations[0].addTo(new helper.Email(config.mailer.cc));
    }
    if (subject == 'ReEntry-Enquiry' || subject.indexOf('Support Ticket') == 0){
        mail.personalizations[0].addTo(new helper.Email(config.mailer.munission_cc));
    }

    if(subject == 'Your Munission Reentry trial is about to expire!' || subject == 'Your Munission Reentry plan is about to expire!'
        || subject == 'Payment Reminder' || subject == 'Subscription Service Suspended' ||subject == 'Transaction Completed'
        || subject == 'Transaction failed' || subject.indexOf('Subscription Payment – Failed') == 0
        || subject.indexOf('Manage Subscription Service') == 0 || subject.indexOf('Subscription Service') == 0){
        mail.personalizations[0].addCc(new helper.Email(config.mailer.munission_cc));
    }

    if(attachments && attachments.length){
        attachments.forEach(function(attach){
            var attachment = new helper.Attachment();
            var file = fs.readFileSync(attach.path);
            var base64File = new Buffer(file).toString('base64');
            attachment.setContent(base64File);
            attachment.setType(attach.type);
            attachment.setFilename(attach.filename);
            attachment.setDisposition('attachment');
            mail.addAttachment(attachment);
        })
    }
    var request = sendGrid.emptyRequest({
        method: 'POST',
        path: '/v3/mail/send',
        body: mail.toJSON()
    });
    sendGrid.API(request, function (error, response) {
        if (error) {
            logger.error("### ENTERED IN deliverEmail MAIN METHOD ERROR BLOCK ###");
            callback(error, null);
        } else {
            logger.info("### ENTERED IN deliverEmail MAIN METHOD ELSE BLOCK ###");
            callback(null, response);
        }
    });
    /*transporter.sendMail({
        from: from || 'Reentry Software <noreply@reentrysoftware.com>',
        to: to,
        cc: cc,
        subject: subject,
        text: content.text,
        html: content.html,
        headers: {
            "priority": "1",
            "X-Priority": "1",
            //"X-MSMail-Priority": "High",
            "Importance": "High"
        },
        attachments : attachments
    }, function (err, response) {
        if (err) {
            logger.error("### ENTERED IN deliverEmail MAIN METHOD ERROR BLOCK ###");
            callback(err, null);
        } else {
            logger.info("### ENTERED IN deliverEmail MAIN METHOD ELSE BLOCK ###");
            callback(null, response);
        }
    });*/
};
