var express                 = require('express'),
    programReviewCtrl       = require('../../controllers'),
    auth                    = require('../../middleware/auth'),
    pgmReviewWrite          = auth.verifyAccess('reviews.write');
    matchapp                = require('../../middleware/matchapp');

var programReviewRouter = express.Router();

programReviewRouter.post("/:participantID/participants/programreview",pgmReviewWrite, programReviewCtrl.addProgramReview);
programReviewRouter.get("/participants/programreview/:programReviewID", programReviewCtrl.getProgramReviewByID);
programReviewRouter.put("/participants/programreview",pgmReviewWrite, programReviewCtrl.updateProgramReview);
programReviewRouter.delete("/participants/programreview/:programReviewID",pgmReviewWrite, programReviewCtrl.deleteProgramReview);
programReviewRouter.get("/participants/getAllParticipantProgramReview/:participantID",matchapp.bulidMatchCond(), programReviewCtrl.getAllParticipantProgramReview);
programReviewRouter.get("/participants/pgmRivwAtchmtSuprtIds/:participantID", programReviewCtrl.getPgmRivwAtchmtSuprtIds);

module.exports = programReviewRouter;