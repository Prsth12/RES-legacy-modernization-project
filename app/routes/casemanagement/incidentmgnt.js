var express                     = require('express'),
    incidentMgntCtrl           = require('../../controllers'),
    auth                        = require('../../middleware/auth'),
    incidentMgntWrite             = auth.verifyAccess('reviews.write'),
    matchapp                    = require('../../middleware/matchapp');

var incidentReportRouter = express.Router();
incidentReportRouter.post("/:participantID/participants/incidentmgnt",incidentMgntWrite, incidentMgntCtrl.addIncidentManagement);
incidentReportRouter.get("/participants/incidentmgnt/:incidentMgntID", incidentMgntCtrl.getIncidentMgntByID);
incidentReportRouter.put("/participants/incidentmgnt", incidentMgntCtrl.updateIncidentMgnt);
incidentReportRouter.get("/participants/getAllParticipantIncidentMgnt/:participantID", incidentMgntCtrl.getAllParticipantIncidentMgnt);
incidentReportRouter.delete("/participants/incidentmgnt/:incidentMgntID", incidentMgntCtrl.deleteIncidentMgnt);

module.exports = incidentReportRouter;