import { SaxessConfig } from "./types";
export declare function checkHealth(config: SaxessConfig): Promise<{
    message: string;
    status: "ok" | string;
}>;
