class ApiError<T> extends Error {
    statusCode: number;
    data: T | undefined;
    constructor(message: string, statusCode: number, data?: T) {
        super(message);
        this.statusCode = statusCode;
        this.data = data ?? undefined;
        Error.captureStackTrace(this, this.constructor);
    }

    // Error.message is non-enumerable, so without this res.json(apiError) drops it.
    toJSON() {
        return {
            message: this.message,
            statusCode: this.statusCode,
            data: this.data,
        };
    }
}

export { ApiError };
