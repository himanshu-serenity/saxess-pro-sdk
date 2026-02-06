import axios from "axios";
import {
  buildClientAssertion,
  buildRequestObject
} from "./assertions";
import { PollAuthResult } from "./types";

export async function startCibaAuth(
  config: any,
  email: string,
  authorizationDetails: any
) {
  const clientAssertion = buildClientAssertion(
    config.clientId,
    `${config.authServerUrl}/token`,
    config.privateKey
  );

  const requestObject = buildRequestObject(
    config.clientId,
    `${config.authServerUrl}/auth/authorize`,
    email,
    authorizationDetails,
    config.privateKey
  );

  const resp = await axios.post(
    `${config.authServerUrl}/auth/authorize`,
    {
      client_id: config.clientId,
      request: requestObject,
      client_assertion_type:
        "urn:ietf:params:oauth:client-assertion-type:jwt-bearer",
      client_assertion: clientAssertion
    },
    { headers: { "Content-Type": "application/json" } }
  );

  return {
    authReqId: resp.data.auth_req_id,
    expiresIn: resp.data.expires_in,
    interval: resp.data.interval
  };
}

export async function pollCibaAuth(
  config: any,
  authReqId: string
): Promise<PollAuthResult> {
  try {
    const clientAssertion = buildClientAssertion(
      config.clientId,
      `${config.authServerUrl}/token`,
      config.privateKey
    );

    const resp = await axios.post(
      `${config.authServerUrl}/auth/token`,
      {
        grant_type: "urn:openid:params:grant-type:ciba",
        auth_code: authReqId,
        client_assertion_type:
          "urn:ietf:params:oauth:client-assertion-type:jwt-bearer",
        client_assertion: clientAssertion
      },
      { headers: { "Content-Type": "application/json" } }
    );

    if (!resp.data.id_token) {
      return { status: "PENDING" };
    }

    return {
      status: "AUTHENTICATED",
      tokens: {
        accessToken: resp.data.access_token,
        idToken: resp.data.id_token,
        refreshToken: resp.data.refresh_token
      }
    };
  } catch (err: any) {
    const error = err.response?.data?.error;
    if (error === "authorization_pending") return { status: "PENDING" };
    if (error === "slow_down") return { status: "SLOW_DOWN" };
    if (error === "invalid_authorization_code") return { status: "EXPIRED" };
    throw err;
  }
}

export async function refreshAccessToken(
  config: any,
  refreshToken: string
) {
  const clientAssertion = buildClientAssertion(
    config.clientId,
    `${config.authServerUrl}/token`,
    config.privateKey
  );

  const resp = await axios.post(
    `${config.authServerUrl}/auth/token`, // Note: Some servers use /auth/token, check your doc
    {
      grant_type: "refresh_token",
      refresh_token: refreshToken,
      client_assertion_type: "urn:ietf:params:oauth:client-assertion-type:jwt-bearer",
      client_assertion: clientAssertion
    },
    { headers: { "Content-Type": "application/json" } }
  );

  return {
    accessToken: resp.data.access_token,
    refreshToken: resp.data.refresh_token, // Rotation: server may send a new one
    expiresIn: resp.data.expires_in
  };
}