class ApiError<T> extends Error {
    statusCode: number;
    data: T | undefined;
    constructor(message: string, statusCode: number, data?: T) {
        super(message);
        this.statusCode = statusCode;
        this.data = data ?? undefined;
        Error.captureStackTrace(this, this.constructor);
    }
}

export { ApiError };
