
var express            = require('express'),
    participants       = require('../../controllers');


var custodyReviewRouter = express.Router();

custodyReviewRouter.post("/:participantID/participants/custodyreview", participants.addCustodyReview);
custodyReviewRouter.get("/participants/custodyreview/:custodyReviewID", participants.getCustodyReviewByID);
custodyReviewRouter.put("/participants/custodyreview", participants.updateCustodyReview);
custodyReviewRouter.delete("/participants/custodyreview/:custodyReviewID", participants.deleteCustodyReview);
custodyReviewRouter.get("/participants/getAllParticipantCustodyReview/:participantID", participants.getAllParticipantCustodyReview);

module.exports = custodyReviewRouter;
