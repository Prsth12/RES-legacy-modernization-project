var express                 = require('express'),
    riskAnalysisCtrl        = require('../../controllers'),
    auth                    = require('../../middleware/auth'),
    matchapp                = require('../../middleware/matchapp'),
    rnrAnalysisWrite        = auth.verifyAccess('rnrtools.write');


var riskAnalysisRouter  = express.Router();

riskAnalysisRouter.post("/riskanalysis", rnrAnalysisWrite, riskAnalysisCtrl.addRiskAnalysis);
riskAnalysisRouter.get("/riskanalysis",matchapp.bulidMatchCond(),  riskAnalysisCtrl.getRiskAnalyses);
riskAnalysisRouter.put("/riskanalysis", riskAnalysisCtrl.updateRiskAnalysis);


riskAnalysisRouter.get("/needanalysis/:dates", riskAnalysisCtrl.generateNeedAnalysis);
riskAnalysisRouter.post("/needanalysis", rnrAnalysisWrite, riskAnalysisCtrl.addNeedAnalysis);
//riskAnalysisRouter.get("/needanalysis/:needAnalysisID", riskAnalysisCtrl.getNeedAnalysis);

riskAnalysisRouter.get("/rnranalysis/:rnrdata", riskAnalysisCtrl.generateRnrAnalysis);
riskAnalysisRouter.post("/rnranalysis", rnrAnalysisWrite, riskAnalysisCtrl.addRnrAnalysis);


riskAnalysisRouter.get("/prioranalyses/:docID/:type", riskAnalysisCtrl.getRiskAnalysis);
riskAnalysisRouter.delete("/prioranalyses/:docID/:type", riskAnalysisCtrl.deleteRiskAnalysis);

//riskAnalysisRouter.get("/rnranalysis/:rnrAnalysisID", riskAnalysisCtrl.getRnrAnalysis);
/*
 rnrAnalysisRouter.post("/:participantID/participants/programreview",rnrAnalysisWrite, rnrAnalysisCtrl.addProgramReview);
rnrAnalysisRouter.get("/rnranalysis/:rnrAnalysisID", rnrAnalysisCtrl.getProgramReviewByID);
rnrAnalysisRouter.get("/rnranalysis", rnrAnalysisCtrl.getAllParticipantProgramReview);
*/

module.exports = riskAnalysisRouter;