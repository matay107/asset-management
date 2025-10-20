export class ApiException extends Error {
    public httpCode: number;
    public errorText: string;

    constructor(message) {
        super(message);
        this.httpCode = 400;
        this.name = "ApiException";
        this.errorText = message;
    }
}

