var express             = require('express'),
    referralCtrl        = require('../../controllers'),
    auth                = require('../../middleware/auth'),
    referralWrite       = auth.verifyAccess('referral.write'),
    matchapp        = require('../../middleware/matchapp');


var referralRouter = express.Router();

referralRouter.post("/referral",referralWrite, referralCtrl.sendReferral);
referralRouter.get("/referral", matchapp.bulidMatchCond(), referralCtrl.getReferrals);
referralRouter.get("/referral/info/:referralID", referralCtrl.viewReferral);
referralRouter.get("/referral/:referralID", referralCtrl.editReferral);
referralRouter.put("/referral",referralWrite, referralCtrl.updateReferral);
referralRouter.delete("/referral/:referralID",referralWrite, referralCtrl.deleteReferral);


module.exports = referralRouter;

