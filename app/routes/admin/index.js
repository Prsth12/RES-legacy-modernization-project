var express             = require('express'),
    adminController     = require('../../controllers'),
    auth                = require('../../middleware/auth'),
    roleMgmtWrite       = auth.verifyAccess('role_mgnt.write'),
    userMgmtWrite       = auth.verifyAccess('role_mgnt.write'),
    billingWrite        = auth.verifyAccess('billing.write'),
    nonuserWrite       = auth.verifyAccess('non_user.write'),
    matchapp            = require('../../middleware/matchapp');


var adminRouter = express.Router();

//user management routes
adminRouter.post("/admin/user",userMgmtWrite, adminController.createNewUser);
adminRouter.get("/admin/user",matchapp.bulidMatchCond(), adminController.getAllUsers);
adminRouter.get("/admin/users",matchapp.bulidMatchCond(), adminController.getAllTaskUsers);
adminRouter.get("/admin/userforusermgnt",matchapp.bulidMatchCond(), adminController.getUsersForUserMgnt);
adminRouter.get("/admin/user/:userID", adminController.getUserByID);
adminRouter.put("/admin/user/",userMgmtWrite, adminController.updateUser);
adminRouter.put("/admin/user/:userID",userMgmtWrite, adminController.activateOrInactivateUser);
adminRouter.get("/admin/rolesandusers",matchapp.bulidMatchCond(), adminController.getRolesAndUsers);
adminRouter.get("/admin/rolesandusers/:regionID", adminController.getUsers);
adminRouter.get("/admin/auditlog",matchapp.bulidMatchCond(), adminController.getUsrAdtLogReport);
adminRouter.get("/admin/auditlog/createpdf", adminController.createUsrAdtLogReport);
adminRouter.get("/admin/useragreement/createpdf", adminController.createUserAgreement);
adminRouter.get("/admin/useragreement/useragreementpdf", adminController.downloadUserAgreementPDF);
adminRouter.get("/admin/checkCount", adminController.checkUsersCount);
adminRouter.post("/admin/user/passwordLink",userMgmtWrite, adminController.passwordLink);
adminRouter.get("/admin/userroles", adminController.getUserRoles);

//Non account Users

adminRouter.post("/admin/nonaccountuser", nonuserWrite,adminController.createNewNonAccountUser);
adminRouter.get("/admin/nonaccountuser", adminController.getAllNonAccountUsers);
adminRouter.put("/admin/nonaccountuser", nonuserWrite,adminController.updateNonPayingUser);
adminRouter.get("/admin/nonaccountuser/:nonaccountuserID", adminController.getNonAccountUsersByID);

// User Account and Non-user Account
adminRouter.get("/admin/userType", adminController.getAllUserType);

//role management routes
adminRouter.post("/admin/role",roleMgmtWrite, adminController.createNewRole);
adminRouter.get("/admin/role", adminController.getAllRoles);
adminRouter.get("/admin/role/:roleID", adminController.getRoleByID);
adminRouter.put("/admin/role/",roleMgmtWrite, adminController.updateRole);

// user work Log routes
adminRouter.get("/useractivity/filter/:startDate/:endDate/:clientID", adminController.getLoginDetails);

adminRouter.get("/admin/billing", adminController.getBillingdetails);
adminRouter.post("/admin/subscription", billingWrite, adminController.manageSubscription);
adminRouter.get("/admin/paymentMethod", billingWrite, adminController.getPaymentMethod);
adminRouter.post("/admin/paymentMethod", billingWrite, adminController.addPaymentMethod);
adminRouter.put("/admin/paymentMethod/:token", billingWrite, adminController.makeDefaultSubscription);
adminRouter.delete("/admin/paymentMethod/:token", billingWrite, adminController.deleteCardDetails);
adminRouter.get("/admin/getSubscription", billingWrite, adminController.getSubscription);

//To update the choosed region
adminRouter.put("/admin/region", adminController.updateChoosedRegion);


module.exports = adminRouter;


