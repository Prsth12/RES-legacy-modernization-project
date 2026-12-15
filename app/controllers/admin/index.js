var _ = require('lodash');

module.exports = _.extend(
    require('./admin.user.server.controller'),
    require('./admin.role.server.controller')
);