var express             = require('express'),
    users               = require('../../controllers'),
    auth                = require('../../middleware/auth'),
    settingsWrite       = auth.verifyAccess('csettings.write'),
    fireManAccess       = auth.verifyAccess('fireman');



var userRouter = express.Router();

userRouter.use(function (req, res, next) {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    res.setHeader('Pragma', 'no-cache');
    next();
});

userRouter.get("/users/me", auth.verifyToken, users.me);
userRouter.post("/users/update", auth.verifyToken, users.update);
//2FA
userRouter.put("/users/update/verify/reset", auth.verifyToken, users.resetVerificationCode);

// Setting up the users password api
userRouter.post("/users/changePassword", auth.verifyToken, users.changePassword);
userRouter.post("/users/forgot", users.forgot);
userRouter.get("/users/validateResetToken/:token", users.validateResetToken);
userRouter.post("/users/reset/:token", users.reset);

// Setting up the users authentication api
userRouter.post("/users/signup", users.signup);
userRouter.post("/users/signin", users.signin);
userRouter.post("/users/fireman/signin", auth.verifyToken, fireManAccess, function (req, res, next) {
    req.fireManLoginAuthorized = true;
    next();
}, users.signin);
//2FA
userRouter.post("/users/signin/verify", users.signInVerification);
userRouter.put("/users/signin/verify", users.resendVerificationCode);

// Signout is idempotent, but the supplied token must match a live session so
// an older tab cannot destroy a newer tab's shared browser session.
userRouter.get("/users/signout", auth.authorizeSignout, users.signout);
userRouter.post("/users/signout", auth.authorizeSignout, users.signout);
userRouter.put("/users/agreement", auth.verifyToken, users.updateUsrAgr);
userRouter.put("/users/lastlogin/:userID", auth.verifyToken, users.updateLastLoginDate);
userRouter.get("/users/role/:roleID", auth.verifyToken, users.getUserRole);
userRouter.get("/users/photo/:userID", auth.verifyToken, users.getPhoto);
userRouter.get("/users/clientlogo/:userID", auth.verifyToken, users.clientlogo);
userRouter.get("/users/verify-email/:username/:key", users.verifyEmailAddress);
userRouter.get("/users/verify-email-reset-pass/:username/:key", users.verifyEmailAddressAndResetPass);
userRouter.put("/users/resendverificationemail", users.resendVerificationEmail);
userRouter.get("/users/casemanager", auth.verifyToken, users.getCasemanagers);
//keep alive user session
userRouter.get("/users/keepalive", auth.verifyToken, users.keepAliveUser);

//To fetch region data for region setup
userRouter.get("/users/region/setup", auth.verifyToken, users.userRegionSetup);
userRouter.get("/users/region", auth.verifyToken, users.userRegions);

//For settings
userRouter.get("/users/settings", auth.verifyToken, settingsWrite, users.getClientSettings);
userRouter.put("/users/settings", auth.verifyToken, settingsWrite, users.updateClientSettings);
userRouter.get("/users/dashboard/settings", auth.verifyToken, users.getDashboardSettings);
userRouter.put("/users/dashboard/settings", auth.verifyToken, users.updateDashboardSettings);

userRouter.post("/users/addMandatory", auth.verifyToken, users.addMandatoryFields);
userRouter.get("/users/MandatoryFields", auth.verifyToken, users.getMandatoryFields);
userRouter.put("/users/updateMandatory", auth.verifyToken, users.updateMandatoryFields);

userRouter.post("/users/phone", auth.verifyToken, users.getPhoneType);//To check valid phone or not
userRouter.get("/users/twofactor", auth.verifyToken, users.getTwoFactorDetails);
userRouter.post("/users/twofactor", auth.verifyToken, users.updateTwoFactorDetails);
userRouter.post("/users/phone/sendotp", auth.verifyToken, users.sendOTP);//To verify phone for 2FA enable
userRouter.get("/users/pushnotify", auth.verifyToken, users.disablePushNotify);//To disable 2FA push notify

// To get release counter
userRouter.put("/users/releasecounter", auth.verifyToken, users.updateReleaseCounter);
userRouter.put("/users/taskNotificationCount", auth.verifyToken, users.updateTaskNotificationCount);
module.exports = userRouter;
