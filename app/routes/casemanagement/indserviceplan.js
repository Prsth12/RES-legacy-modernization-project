var express = require('express'),
    indServicePlanCtrl = require('../../controllers/casemanagement/indserviceplan.controller'),
    auth = require('../../middleware/auth'),
    indServicePlanWrite = auth.verifyAccess('indserviceplan.write'),
    disclosureRead = auth.verifyAccess('disclosureform.read'),
    matchapp = require('../../middleware/matchapp');

var indServicePlanRouter = express.Router();

indServicePlanRouter.get("/serviceplan", matchapp.bulidMatchCond(), indServicePlanCtrl.getIndServicePlans);
indServicePlanRouter.put("/serviceplan", indServicePlanWrite, indServicePlanCtrl.addIndServicePlan);
indServicePlanRouter.delete("/serviceplan/:indServicePlanID", indServicePlanWrite, indServicePlanCtrl.deleteIndServicePlan);
indServicePlanRouter.get("/serviceplan/:indServicePlanID", indServicePlanCtrl.getIndServicePlan);
indServicePlanRouter.get("/serviceplan/download/:indServicePlanID", indServicePlanWrite, indServicePlanCtrl.getIndServicePlanDL);
indServicePlanRouter.get("/disclosure/download/:participantID", disclosureRead, indServicePlanCtrl.getDisclosureFormDL);

module.exports = indServicePlanRouter;