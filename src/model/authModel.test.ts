import { authorizeName, logoutUser } from "./authorizeModel";

import { expect, jest, beforeEach, describe, it } from "@jest/globals";
import { typedFetch, emptyFetch } from "./fetch";
import { slog } from "./../slog";
//import authResponseSchema from './../../schemas/authResponse.json'

jest.mock("./fetch");
jest.mock("./../slog");

declare const process: {
  env: {
    DATABASE_HOST: string;
    DATABASE_PATH: string;
    AUTH_PATH: string;
  };
};

describe("Logging In", () => {
  const mockUrl = process.env.DATABASE_HOST;
  const mockAuthPath = process.env.AUTH_PATH;
  const mockUsername = "testUser";
  const mockToken = "mockToken";

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should authorize a user and return a token", async () => {
    const mockResponse = { token: "mockToken" };
    (typedFetch as jest.Mock).mockImplementation(() =>
      Promise.resolve(mockResponse),
    );

    const result = await authorizeName(mockUsername, mockUrl, mockAuthPath);

    expect(result).toBeTruthy();
    expect(typedFetch).toHaveBeenCalledWith(`${mockUrl}/${mockAuthPath}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: `{"username": "${mockUsername}"}`,
    });
    expect(slog.info).toHaveBeenCalledWith("Bearer", ["token", mockToken]);
  });

  //   it('should throw an error if the response cannot be validated', async () => {

  //     const mockAjvInstance = { compile: jest.fn(() => () => false,) };
  //     const invalidURL = "asdfasd"
  //     jest.mock('ajv', () => () => mockAjvInstance);

  //      expect(()=>{authorizeName(mockUsername, invalidURL, mockAuthPath);}).toThrowError(
  //       `Could not validate Response from Server`
  //     );

  //     expect(mockAjvInstance.compile).toHaveBeenCalledWith(authResponseSchema);
  //   });
});
describe("Logging Out", () => {
  const mockUrl = process.env.DATABASE_HOST;
  const mockAuthPath = process.env.AUTH_PATH;
  const mockUsername = "testUser";
  const mockToken = "mockToken";

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should unauthorize a user from the system", async () => {
    let mockResponse: void;

    (typedFetch as jest.Mock).mockImplementation(() =>
      Promise.resolve(mockResponse),
    );

    const result = await logoutUser(
      mockUsername,
      mockUrl,
      mockAuthPath,
      mockToken,
    );

    expect(result).toBeFalsy();
    expect(emptyFetch).toHaveBeenCalledWith(`${mockUrl}/${mockAuthPath}`, {
      method: "DELETE",
      headers: { accept: "*/*", Authorization: `Bearer ${mockToken}` },
      body: `{"username": "${mockUsername}"}`,
    });
  });
});
