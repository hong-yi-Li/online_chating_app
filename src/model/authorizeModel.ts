/**
 * Package representing the Authorization Model part of Model
 */
import { emptyFetch, typedFetch } from "./fetch";
import { slog } from "./../slog";
import Ajv from "ajv";
import authResponseSchema from "./../../schemas/authResponse.json";
/**
 *  The representation of what object an auth response from the database should
 *  look like
 */
interface authResponse {
  token: string /**Token: string representing a token for a user */;
}

/**
 *  A class encapsulating all the the database behavior at the auth path
 */
export class authorizeModel {
  /** Authorize sends an auth request to the database at the authPath and
   *  returns the response.
   *
   * @param username  The username of the user to be authorized
   * @param url       The url of the database
   * @param authPath  The authorization path relative to the url
   * @returns         A Promise of the authResponse (which is just a token)
   */
  async authorizeName(
    username: string,
    url: string,
    authPath: string,
  ): Promise<string> {
    // Init options for http request
    const options = {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: `{"username": "${username}"}`,
    };
    const ajv = new Ajv();
    const validate = ajv.compile(authResponseSchema);

    // Send auth request

    var token = await typedFetch<authResponse>(url + "/" + authPath, options);
    if (validate(token)) {
      slog.info("Bearer", ["token", token.token]);
      return token.token;
    } else {
      throw new Error(`Could not validate Response from Server`);
    }
  }

  /** Logs out the specified user from the database, invalidating their token.
   *
   *  @param username     The username to be logged out
   *  @param url          The url of the database
   *  @param authPath     The path to authorize relative to the url
   *  @param bearerToken  A valid bearer token for the database
   *  @returns            A void promise that resolves as long as an error isn't
   *                      thrown
   */
  async logoutUser(
    username: string,
    url: string,
    authPath: string,
    bearerToken: string,
  ): Promise<void> {
    const options = {
      method: "DELETE",
      headers: {
        accept: "*/*",
        Authorization: `Bearer ${bearerToken}`,
      },
      body: `{"username": "${username}"}`,
    };

    await emptyFetch(url + "/" + authPath, options);
  }
}

/** Authorize sends an auth request to the database at the authPath and
 *  returns the response.
 *
 * @param username  The username of the user to be authorized
 * @param url       The url of the database
 * @param authPath  The authorization path relative to the url
 * @returns         A Promise of the authResponse (which is just a token)
 */
export async function authorizeName(
  username: string,
  url: string,
  authPath: string,
): Promise<string> {
  // Init options for http request
  const options = {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: `{"username": "${username}"}`,
  };
  const ajv = new Ajv();
  const validate = ajv.compile(authResponseSchema);

  // Send auth request

  var token = await typedFetch<authResponse>(url + "/" + authPath, options);
  if (validate(token)) {
    slog.info("Bearer", ["token", token.token]);
    return token.token;
  } else {
    throw new Error(`Could not validate Response from Server`);
  }
}

/** Logs out the specified user from the database, invalidating their token.
 *
 *  @param username     The username to be logged out
 *  @param url          The url of the database
 *  @param authPath     The path to authorize relative to the url
 *  @param bearerToken  A valid bearer token for the database
 *  @returns            A void promise that resolves as long as an error isn't
 *                      thrown
 */
export async function logoutUser(
  username: string,
  url: string,
  authPath: string,
  bearerToken: string,
): Promise<void> {
  const options = {
    method: "DELETE",
    headers: {
      accept: "*/*",
      Authorization: `Bearer ${bearerToken}`,
    },
    body: `{"username": "${username}"}`,
  };

  await emptyFetch(url + "/" + authPath, options);
}
