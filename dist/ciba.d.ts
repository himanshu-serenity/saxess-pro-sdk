import { PollAuthResult } from "./types";
export declare function startCibaAuth(config: any, email: string, authorizationDetails: any): Promise<{
    authReqId: any;
    expiresIn: any;
    interval: any;
}>;
export declare function pollCibaAuth(config: any, authReqId: string): Promise<PollAuthResult>;
export declare function refreshAccessToken(config: any, refreshToken: string): Promise<{
    accessToken: any;
    refreshToken: any;
    expiresIn: any;
}>;
