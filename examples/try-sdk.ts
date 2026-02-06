import {
  SaxessProAuth, AuthorizationType,
  AuthorizationPurpose,
  AuthorizationAction,
  DeviceBinding
} from "../src";
import * as fs from "fs";
import * as dotenv from "dotenv";

dotenv.config();

// Configuration using your existing environment variables
const config = {
  authServerUrl: process.env.AUTH_SERVER_URL!,
  clientId: process.env.CLIENT_ID!,
  clientName: process.env.CLIENT_NAME!,
  privateKey: fs.readFileSync(process.env.PRIVATE_KEY_PATH!, "utf8"),
};

const sdk = new SaxessProAuth(config);

async function runExample() {
  try {

    const health = await sdk.healthCheck();
    console.log(health);

    console.log("--- Starting Auth ---");
    const auth = await sdk.startAuthentication({
      email: "user@gmail.com",
      authorizationDetails: {
        type: AuthorizationType.BIOMETRIC_ASSERTION,
        purpose: AuthorizationPurpose.SECURE_LOGIN,
        actions: [AuthorizationAction.AUTHENTICATE],
        deviceBinding: DeviceBinding.NFC_CARD,
      }
    });

    console.log("Started! Request ID:", auth.authReqId);
    console.log(`Polling every ${auth.interval} seconds...`);

    // Simple Polling Loop
    const pollInterval = setInterval(async () => {
      const result = await sdk.pollAuthentication(auth.authReqId);
      console.log("Current Status:", result);

      if (result.status === "AUTHENTICATED") {
        clearInterval(pollInterval);
        console.log("✅ Authenticated!");

        // Verify the ID Token using the SDK
        const user = await sdk.verifyIdToken(result.tokens.idToken);
        console.log("Verified User:", user);

        const oldRefreshToken = result.tokens.refreshToken;
        console.log("Original Refresh Token:", oldRefreshToken.substring(0, 10) + "...");

        // TEST REFRESH LOGIC
        console.log("--- Testing Token Refresh ---");
        try {
          const refreshed = await sdk.refreshTokens(oldRefreshToken);
          console.log("✅ Refresh Success!");
          console.log("New Access Token:", refreshed.accessToken.substring(0, 10) + "...");
          console.log("New Refresh Token:", refreshed.refreshToken.substring(0, 10) + "...");

          // Verify refresh token using the SDK
          const user = await sdk.verifyIdToken(refreshed.accessToken);
          console.log("Verified User:", user);

        } catch (refreshErr: any) {
          console.error("❌ Refresh Failed:", refreshErr.response?.data || refreshErr.message);
        }


      } else if (result.status === "EXPIRED") {
        clearInterval(pollInterval);
        console.log("❌ Request expired.");
      } else {
        console.log("Rest Status:", result.status);
      }
    }, auth.interval * 1000);

  } catch (error: any) {
    console.error("Test Failed:", error.response?.data || error.message);
  }
}

runExample();