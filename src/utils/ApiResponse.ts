export class ApiResponse<T> {
    statusCode: number;
    message: string;
    data: T | undefined;
    constructor(statusCode: number, message: string, data?: T) {
        this.statusCode = statusCode;
        this.message = message;
        this.data = data ?? undefined;
    }
}
