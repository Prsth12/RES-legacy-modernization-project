var express                     = require('express'),
    custodyReviewCtrl           = require('../../controllers'),
    auth                        = require('../../middleware/auth'),
    cstyReviewWrite             = auth.verifyAccess('reviews.write'),
    matchapp                    = require('../../middleware/matchapp');

var custodyReviewRouter = express.Router();

custodyReviewRouter.post("/:participantID/participants/custodyreview",cstyReviewWrite, custodyReviewCtrl.addCustodyReview);
custodyReviewRouter.get("/participants/custodyreview/:custodyReviewID", custodyReviewCtrl.getCustodyReviewByID);
custodyReviewRouter.put("/participants/custodyreview",cstyReviewWrite, custodyReviewCtrl.updateCustodyReview);
custodyReviewRouter.delete("/participants/custodyreview/:custodyReviewID",cstyReviewWrite, custodyReviewCtrl.deleteCustodyReview);
custodyReviewRouter.get("/participants/getAllParticipantCustodyReview/:participantID", custodyReviewCtrl.getAllParticipantCustodyReview);
custodyReviewRouter.get("/reviews/getallreviews/:isExcel/:draw",matchapp.bulidMatchCond(), custodyReviewCtrl.getAllParticipantsReviews);
custodyReviewRouter.get("/participants/cstyRivwAtchmtSuprtIds/:participantID", custodyReviewCtrl.getCstyRivwAtchmtSuprtIds);

//
custodyReviewRouter.get("/contacttype",custodyReviewCtrl.getContactType);
custodyReviewRouter.get("/contactdatemandatory",custodyReviewCtrl.getContactDateMandatory);

module.exports = custodyReviewRouter;
