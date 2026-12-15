var express                     = require('express'),
    caseMgtnReviewCtrl          = require('../../controllers'),
    auth                        = require('../../middleware/auth'),
    caseMgmtReviewWrite         = auth.verifyAccess('reviews.write');


var caseMgntReviewRouter = express.Router();

caseMgntReviewRouter.post("/:participantID/participants/casemgntreview",caseMgmtReviewWrite, caseMgtnReviewCtrl.addCaseMgntReview);
caseMgntReviewRouter.get("/participants/casemgntreview/:reviewID", caseMgtnReviewCtrl.getCaseMgntReviewByID);
caseMgntReviewRouter.put("/participants/casemgntreview",caseMgmtReviewWrite, caseMgtnReviewCtrl.updateCaseMgntReview);
caseMgntReviewRouter.delete("/participants/casemgntreview/:reviewID",caseMgmtReviewWrite, caseMgtnReviewCtrl.deleteCaseMgntReview);
caseMgntReviewRouter.get("/participants/getAllCaseMgntReview/:participantID", caseMgtnReviewCtrl.getAllCaseMgntReview);
caseMgntReviewRouter.get("/participants/getAllCaseMgntReviewID/:participantID", caseMgtnReviewCtrl.getAllCaseMgntReviewID);


module.exports = caseMgntReviewRouter;