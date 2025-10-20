import {ApiException} from "@@exception/ApiException";

export class AuthException extends ApiException {
    constructor(message) {
        super(message);
        this.httpCode = 403;
        this.name = "AuthException";
    }
}