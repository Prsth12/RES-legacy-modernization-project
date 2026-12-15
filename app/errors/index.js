
var BadRequestError            = require('./bad-request-error'),
    NotFoundError              = require('./not-found-error'),
    UnAuthorizationError       = require('./un-authorization-error'),
    SignupError                = require('./signup-error'),
    PaymentError               = require('./payment-error'),
    DatabaseError               = require('./database-error'),

    errors;


errors = {

    throwError: function (err) {
        throw err;
    }


}
errors['throwError'] = errors['throwError'].bind(errors);

module.exports                              = errors;
module.exports.BadRequestError              = BadRequestError;
module.exports.NotFoundError                = NotFoundError;
module.exports.UnAuthorizationError         = UnAuthorizationError;
module.exports.SignupError                  = SignupError;
module.exports.PaymentError                 = PaymentError;
module.exports.DatabaseError                 = DatabaseError;


