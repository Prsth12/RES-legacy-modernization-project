
var _ = require('lodash');

module.exports = _.extend(
    require('./users.authentication.server.controller'),
    require('./users.authorization.server.controller'),
    require('./users.password.server.controller'),
    require('./users.profile.server.controller')
);