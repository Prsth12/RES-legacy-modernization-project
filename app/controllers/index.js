
var _ = require('lodash');

module.exports = _.extend(
    require('./core'),
    require('./lookup'),
    require('./users'),
    require('./admin'),
    require('./participants'),
    require('./program'),
    require('./casemanagement'),
    require('./reports'),
    require('./supplier'),
    require('./releasenotes'),
    require('./referral'),
    require('./dashboard'),
    require('./charts'),
    require('./superadmin'),
    require('./payment/braintree.controller'),
    require('./client/client.profile.server.controller'),
    require('./support')
);