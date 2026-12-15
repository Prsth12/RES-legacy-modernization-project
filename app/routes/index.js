var coreRoutes                  =   require('./core'),
    participantRoutes           =   require('./participant'),
    adminRoutes                 =   require('./admin'),
    caseManagementRoutes        =   require('./casemanagement'),
    lookupRoutes                =   require('./lookup'),
    programmingRoutes           =   require('./program'),
    reportRoutes                =   require('./report'),
    userRoutes                  =   require('./user'),
    errors                      =   require('../errors'),
    supplierRoutes              =   require('./supplier'),
    referralRoutes              =   require('./referral'),
    dashboardRoutes             =   require('./dashboard'),
    chartRoutes                 =   require('./charts'),
    superAdminRoutes            =   require('./superadmin'),
    releasenotesRoutes          =   require('./releasenotes'),
    supportRoutes               =   require('./support'),

    setupRoutes;


module.exports = {
    adminRoutes             : adminRoutes ,
    coreRoutes              : coreRoutes,
    userRoutes              : userRoutes,
    lookupRoutes            : lookupRoutes,
    participantRoutes       : participantRoutes,
    programmingRoutes       : programmingRoutes,
    caseManagementRoutes    : caseManagementRoutes,
    reportRoutes            : reportRoutes,
    supplierRoutes          : supplierRoutes,
    referralRoutes          : referralRoutes,
    dashboardRoutes         : dashboardRoutes,
    chartRoutes             : chartRoutes,
    superAdminRoutes        : superAdminRoutes,
    releasenotesRoutes      : releasenotesRoutes,
    supportRoutes           : supportRoutes
};
