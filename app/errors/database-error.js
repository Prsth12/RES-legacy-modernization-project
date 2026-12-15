
function DatabaseError(message) {
    this.message = message;
    this.stack = new Error().stack;
    this.statusCode = 500;
    this.errorType = this.name;
}

DatabaseError.prototype = Object.create(Error.prototype);
DatabaseError.prototype.name = 'DatabaseError';

module.exports = DatabaseError;
