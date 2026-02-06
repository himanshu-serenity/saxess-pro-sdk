import { SaxessConfig, StartAuthInput } from "./types";
export declare class SaxessProAuth {
    private config;
    constructor(config: SaxessConfig);
    healthCheck(): Promise<{
        message: string;
        status: "ok" | string;
    }>;
    startAuthentication(input: StartAuthInput): Promise<{
        authReqId: any;
        expiresIn: any;
        interval: any;
    }>;
    pollAuthentication(authReqId: string): Promise<import("./types").PollAuthResult>;
    verifyIdToken(idToken: string): Promise<{
        email: any;
        subject: any;
        acr: any;
    }>;
    refreshTokens(refreshToken: string): Promise<{
        accessToken: any;
        refreshToken: any;
        expiresIn: any;
    }>;
}
