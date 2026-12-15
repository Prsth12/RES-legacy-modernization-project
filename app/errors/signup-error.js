
function SignupError(message) {
    this.message = message;
    this.stack = new Error().stack;
    this.statusCode = 500;
    this.errorType = this.name;
}

SignupError.prototype = Object.create(Error.prototype);
SignupError.prototype.name = 'SignupError';

module.exports = SignupError;
