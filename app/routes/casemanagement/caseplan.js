var express                 = require('express'),
    caseplanCtrl            = require('../../controllers'),
    auth                    = require('../../middleware/auth'),
    casePlanWrite           = auth.verifyAccess('case_plan.write'),
    matchapp                = require('../../middleware/matchapp');


var caseplanRouter  = express.Router();

caseplanRouter.get("/caseplan/participantInfo/:participantID", caseplanCtrl.getParticipantInfo);
caseplanRouter.post("/caseplan", casePlanWrite, caseplanCtrl.addCaseplan);
caseplanRouter.get("/caseplan",matchapp.bulidMatchCond(), caseplanCtrl.getCaseplans);
caseplanRouter.get("/caseplan/:caseplanID", caseplanCtrl.getCaseplan);
caseplanRouter.put("/caseplan/:caseplanID", casePlanWrite, caseplanCtrl.updateCaseplan);
caseplanRouter.delete("/caseplan/:caseplanID", casePlanWrite, caseplanCtrl.deleteCaseplan);
caseplanRouter.put("/caseplan/actionplans/:caseplanID", casePlanWrite, caseplanCtrl.addActionPlan);
caseplanRouter.get("/caseplan/actionplans/:caseplanID", caseplanCtrl.getActionPlans);
caseplanRouter.put("/actionplans/:actionplanID", casePlanWrite, caseplanCtrl.updateActionPlan);
caseplanRouter.get("/actionplans/:actionplanID", caseplanCtrl.getActionPlan);
caseplanRouter.delete("/actionplans/:actionplanID", casePlanWrite, caseplanCtrl.deleteActionPlan);
caseplanRouter.put("/caseplan/sltplans/:caseplanID", casePlanWrite, caseplanCtrl.addSLTPlan);
caseplanRouter.get("/caseplan/sltplans/:caseplanID", caseplanCtrl.getSLTPlans);
caseplanRouter.put("/sltplans/:sltplanID", casePlanWrite, caseplanCtrl.updateSLTPlan);
caseplanRouter.get("/sltplans/:sltplanID", caseplanCtrl.getSLTPlan);
caseplanRouter.delete("/sltplans/:sltplanID", casePlanWrite, caseplanCtrl.deleteSLTPlan);
caseplanRouter.put("/caseplan/financialneeds/:caseplanID", casePlanWrite, caseplanCtrl.addFinNeed);
caseplanRouter.get("/caseplan/financialneeds/:caseplanID", caseplanCtrl.getFinNeeds);
caseplanRouter.put("/financialneeds/:finneedID", casePlanWrite, caseplanCtrl.updateFinNeed);
caseplanRouter.get("/financialneeds/:finneedID", caseplanCtrl.getFinNeed);
caseplanRouter.delete("/financialneeds/:finneedID", casePlanWrite, caseplanCtrl.deleteFinNeed);
caseplanRouter.put("/caseplan/followuplogs/:caseplanID", casePlanWrite, caseplanCtrl.addFollowupLog);
caseplanRouter.get("/caseplan/followuplogs/:caseplanID", caseplanCtrl.getFollowupLogs);
caseplanRouter.put("/followuplogs/:logID", casePlanWrite, caseplanCtrl.updateFollowupLog);
caseplanRouter.get("/followuplogs/:logID", caseplanCtrl.getFollowupLog);
caseplanRouter.delete("/followuplogs/:logID", casePlanWrite, caseplanCtrl.deleteFollowupLog);
caseplanRouter.get("/caseplan/:caseplanID/download", caseplanCtrl.downloadCaseplan);

// LINC-specific: append followUpNote
caseplanRouter.post('/caseplans/:id/followUpNotes', casePlanWrite, caseplanCtrl.appendFollowUpNote);
// Alias: accept singular /caseplan/:id/followUpNotes as some clients may POST to that path
caseplanRouter.post('/caseplan/:id/followUpNotes', casePlanWrite, caseplanCtrl.appendFollowUpNote);
// Follow-up Notes: individual note operations (LINC only)
caseplanRouter.get('/followUpNotes/:noteID', caseplanCtrl.getFollowUpNote);
caseplanRouter.put('/followUpNotes/:noteID', casePlanWrite, caseplanCtrl.updateFollowUpNote);
caseplanRouter.delete('/followUpNotes/:noteID', casePlanWrite, caseplanCtrl.deleteFollowUpNote);
caseplanRouter.put("/caseplan/goals/:caseplanID/:participantID", casePlanWrite, caseplanCtrl.addCasePlanGoal);
 caseplanRouter.get("/caseplan/goals/:caseplanID", caseplanCtrl.getCasePlanGoals);
 caseplanRouter.get("/goals/:goalID", caseplanCtrl.getCasePlanGoal);
 caseplanRouter.delete("/goals/:goalID", casePlanWrite, caseplanCtrl.deleteCasePlanGoal);
caseplanRouter.put("/goals/:goalID/:caseplanID/:participantID", casePlanWrite, caseplanCtrl.updateCasePlanGoal);

module.exports = caseplanRouter;
