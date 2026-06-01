export class ApiResponse<T> {
    message: string;
    data: T | undefined;
    constructor(message: string, data?: T) {
        this.message = message;
        this.data = data ?? undefined;
    }
}
