var  _                   = require('lodash'),
    path 				= require('path'),
    mongoose            = require('mongoose'),
    User                = mongoose.model('User'),
    EmailTemplate 		= require('email-templates').EmailTemplate,
    templatesDir 		= path.resolve('./public','report_templates'),
    pdf                 = require('html-pdf'),
    async               = require("async"),
    logger				= require('../logger');



exports.userAgreementPdf = function(clientID, userID, agreement) {
    var message = 'Not Found';
    if (userID) {
        async.waterfall([
            function getUserAgreement(callback) {
                generateUserAgreement(clientID,userID, function (err, report) {
                    if (err) {
                        logger.error("Error occurred in generateUserAgreement for ClientID- " + clientID + " and UserID- " +userID + " Stack" + JSON.stringify(err));
                        message = 'something went wrong';
                        agreement(err, null);
                    }  else {
                        var temp = {};
                        temp.uAgData = report;
                        temp.headerHeight="35mm";
                        temp.footerHeight="20mm";
                        temp.footerContent='<div id="pageFooter" style="text-align: center;  font-size: xx-small"><br><font color="#00008b"> 560 E Chatham St, Cary, NC 27511 | Tel: 919-321-2929 |</font> <font color="blue">www.reentrysoftware.com</font> </div>'
                        callback(null, temp);
                    }
                })
            },
            function getPDF(temp) {
                generatePDF(temp, 'useragreement', clientID, userID, 'user-agreement', function (err, data) {
                    if (err) {
                        message = 'failed';
                    } else {
                        message = 'created';
                    }
                    agreement(null, message);
                })
            }
        ], function (err, result) {
            if (err) {
                agreement(err, null);
            }
        })
    }else {
        agreement(null, message);
    }
};

function generateUserAgreement(clientID,userID, callback) {
    User.aggregate([
        {
            $match: {
                "client.clientID" : mongoose.Types.ObjectId(clientID),"isAdmin": true
            }
        },
        {
            $lookup: {
                "from": "clients",
                "localField": "client.clientID",
                "foreignField": "_id",
                "as": "clients"
            }
        },
        {
            $unwind: "$clients"
        },
        {
            $project: {

                signUpDate:{$dateToString: {format: "%m-%d-%Y", date: "$clients.created"}},
                organizationName:"$clients.clientName",
                userName:"$displayName",
                state:"$address.state",
                address:{ "$cond": {
                        "if":{ $and:["$address.address2",{ "$ne": [ "$address.address2", "" ] }]},
                        "then":{ $concat: [ "$address.address1", ", " , "$address.address2",", ","$address.city",", ","$address.state",", "] },
                        "else": { $concat: [ "$address.address1", ", " ,"$address.city",", ","$address.state",", "] }
                    }},
                zip:"$address.zip"
            }
        }

    ]).exec(function (err, docs) {
        if (err) {
            callback(err, null);
        } else {
            if(_.isEmpty(docs)){
                callback(null, []);
            }else {
                callback(null, docs[0]);
            }
        }
    });
}

function generatePDF(data, templatePath, clientID, userID, fileName, callback) {
    //var pageSize = 'A2';
    if(data && data.arr && data.arr.length > 0){
        var columns = Object.keys(data.arr[0]).length;
        var pageSize = (columns > 6)?'A2':'A4';
    } else {
        pageSize = 'A4';
    }
    var template = new EmailTemplate(path.join(templatesDir, templatePath));
    template.render(data, function (err, results) {
        if (err) {
            logger.error("Error occurred in generatePDF -"+templatePath+" for ClientID- " + clientID + " and UserID- " + userID + " Stack" + JSON.stringify(err));
            callback(err, null);
        } else {
            var options = {format: pageSize,
                "header": {
                    "height": data.headerHeight
                },
                "footer": {
                    "height": data.footerHeight,
                    "contents":data.footerContent
                }};
            pdf.create(results.html, options).toFile(path.resolve('./reports/' + fileName + '-' + clientID + '.pdf'), function (err, pdfStream) {
                if (err) {
                    logger.error("Error occurred in generatePDF -"+templatePath+" for ClientID- " + clientID + " and UserID- " + userID + " Stack" + JSON.stringify(err));
                    callback(err, null);
                } else {
                    callback(null, {message: "created"});
                }
            });
        }
    });
}
