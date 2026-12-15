var _ = require('lodash'),
    mailer = require('../email.server.controller.js'),
    mongoose = require('mongoose'),
    logger = require('../../logger'),
    async = require('async'),
    User = mongoose.model('User'),
    config = require('../../config'),
    SupportTicket = mongoose.model('SupportTicket'),
    multer = require('multer');

module.exports = {

    sendSupportTicket: function (req, res) {
        async.waterfall([
            function fileUpload(callback) {
                var upload = multer({dest: './supportticket'}).single('image');
                upload(req, res, function (err) {
                    if (err) {
                        logger.error('Error at sendSupportTicket file upload for clientID ' + req.session.clientID + ' and error :' + JSON.stringify(err));
                        return res.status(400).json({message: "File templates upload error"});
                    } else {
                        callback(null, {file: req.file, reqBodydata: req.body});
                    }
                });
            }, function getUserInfo(fileInfo, callback) {
                User.findOne({
                    "client.clientID": mongoose.Types.ObjectId(req.session.clientID),
                    _id: mongoose.Types.ObjectId(req.session.userID)
                }, {client: 1, username: 1, email: 1, phone: 1, displayName: 1}, function (err, userInfo) {
                    if (err) {
                        logger.error('Error at sendSupportTicket get user detail for clientID ' + req.session.clientID + ' and error :' + JSON.stringify(err));
                        return res.status(400).json({message: "File templates upload error"});
                    } else {
                        callback(null, fileInfo, userInfo);
                    }
                })
            },
            function getLastSupportTicket(fileInfo, userInfo, callback) {
                SupportTicket.find({}, {supportTicket: 1}).sort({supportTicket:-1}).limit(1).exec().then(function (tickets) {
                    callback(null, fileInfo, userInfo, tickets.length ? tickets[0].supportTicket : 0);
                }).catch(function (err) {
                    logger.error('Error at get last supportTicket for clientID ' + req.session.clientID + ' and error :' + JSON.stringify(err));
                    return res.status(400).json({message: "Generate support ticket error"});
                });
            },
            function sendEmail(fileInfo, userInfo, ticket, callback) {
                var mailObj = {};
                ticket++;
                try {
                    mailObj = {
                        fromaddress: fileInfo.reqBodydata.name + '<' + userInfo.email + '>',
                        username: userInfo.displayName,
                        useremail: userInfo.email,
                        userorganization: userInfo.client.clientName,
                        userphone: fileInfo.reqBodydata.phone,
                        description: fileInfo.reqBodydata.description,
                        toaddress: config.mailer.cc,
                        subject: 'Support Ticket #'+ '000000'.slice(ticket.toString().length)+ticket
                    };

                    if (fileInfo.file) {
                        mailObj.attachments = [{
                            filename: fileInfo.file.originalname,
                            file: fileInfo.file.filename,
                            path: './supportticket/' + fileInfo.file.filename
                        }]
                    }
                    var support = SupportTicket();
                    support.clientID = req.session.clientID;
                    support.userID = req.session.userID;
                    support.supportTicket = ticket;
                    support.description = fileInfo.reqBodydata.description;
                    support.phone = fileInfo.reqBodydata.phone;
                    support.fileID = fileInfo.file ? fileInfo.file.filename : '';
                    support.fileName = fileInfo.file ? fileInfo.file.originalname : '',
                    support.created = new Date();
                    support.save(function (err) {
                        if (err) {
                            logger.error('Error at save support ticket for clientID ' + req.session.clientID + ' and error : ' + JSON.stringify(err));
                        }
                    })
                    callback(null, mailObj);
                } catch (e) {
                    callback(e, null);
                }
            }
        ], function (err, mailObj) {
            if (err) {
                logger.error('Error at sendSupportTicket file upload for clientID ' + req.session.clientID + ' and error :' + JSON.stringify(err));
                return res.status(400).json({message: "File templates upload error"});
            } else {
                mailer.sendEmail("SUPPORTTICKET", mailObj);
                res.json({"status": "success", "message": "We Received Report an Issue Mail"});
            }
        });
    },
    getClientSupportTickets: function (req, res) {
        SupportTicket.aggregate([
            {
                $match: {
                    "clientID": mongoose.Types.ObjectId(req.session.clientID),
                    "userID": mongoose.Types.ObjectId(req.session.userID)
                }
            },
            {
                $lookup: {
                    "from": "users",
                    "localField": "userID",
                    "foreignField": "_id",
                    "as": "user"
                }
            },
            {
                $unwind: {
                    path: "$user",
                    preserveNullAndEmptyArrays: true // optional
                }
            },
            {
                $project: {
                    supportTicket: 1,
                    email: "$user.email",
                    phone: 1,
                    userName: "$user.displayName",
                    created: {$dateToString: {format: "%m-%d-%Y", date: "$created"}}
                }
            }
        ]).exec(function (err, docs) {
            if (err) {
                logger.error('Error occurred at getClientSupportTickets for clientID ' + req.session.clientID + ' and userID ' + req.session.userID + ' ' + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                _.forEach(docs, function (doc) {
                    doc.supportTicket = '000000'.slice(doc.supportTicket.toString().length)+doc.supportTicket;

                })
                res.status(200).json(docs);
            }
        });
    },

    getclientSupportTicketById: function (req, res) {
        SupportTicket.aggregate([
            {
                $match: {_id: mongoose.Types.ObjectId(req.params.supportID)}
            },
            {
                $lookup: {
                    "from": "users",
                    "localField": "userID",
                    "foreignField": "_id",
                    "as": "user"
                }
            },
            {
                $unwind: {
                    path: "$user",
                    preserveNullAndEmptyArrays: true // optional
                }
            },
            {
                $project: {
                    supportTicket: 1,
                    email: "$user.email",
                    phone: 1,
                    userName: "$user.displayName",
                    created: {$dateToString: {format: "%m-%d-%Y", date: "$created"}},
                    description: 1,
                    fileID: 1,
                    fileName: 1
                }
            }
        ]).exec(function (err, doc) {
            if (err) {
                logger.error('Error occurred at getClientSupportTicketById for clientID ' + req.session.clientID + ' and userID ' + req.session.userID + ' ' + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.status(200).json(doc[0]);
            }
        });
    }
};
