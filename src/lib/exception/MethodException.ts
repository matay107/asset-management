import {ApiException} from "@@exception/ApiException";

export class MethodException extends ApiException {
    constructor(message) {
        super(message);
        this.httpCode = 405;
        this.name = "MethodException";
    }
}