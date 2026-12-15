
function PaymentError(message) {
    this.message = message;
    this.stack = new Error().stack;
    this.statusCode = 402;
    this.errorType = this.name;
}

PaymentError.prototype = Object.create(Error.prototype);
PaymentError.prototype.name = 'PaymentError';

module.exports = PaymentError;
