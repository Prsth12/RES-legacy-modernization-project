// # UnAuthorizedError
// Custom error class with status code and type prefilled.

function UnAuthorizedError(message) {
    this.message = message;
    this.stack = new Error().stack;
    this.statusCode = 403;
    this.errorType = this.name;
}

UnAuthorizedError.prototype = Object.create(Error.prototype);
UnAuthorizedError.prototype.name = 'UnAuthorizedError';

module.exports = UnAuthorizedError;
