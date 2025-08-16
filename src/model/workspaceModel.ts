/**
 * Package representing the Workspace Model part of Model
 */
import { typedFetch, emptyFetch } from "./fetch";
import { slog } from "./../slog";
import { DbDocument, putResponse } from "./interfaces/interfaces";
import Ajv from "ajv";
import arrayOfDocSchema from "./../../schemas/arrayOfDoc.json";
import docSchema from "./../../schemas/document.json";
import putResponseSchema from "./../../schemas/putResponse.json";

/**
 *  A class encapsulating all the behavior for workspaces in the database
 */
export class workspaceModel {
  /** createWorkspace creates a workspace with the given name. Is unsuccessful
   *  if a workspace called name already exists. authorize must have been called
   *  before this method
   *
   * @param name  The name of the workspace to be created.
   * @param url  String representing the url of the database host to call to
   * @param dbPath String representing path to the top level database
   * @param bearerToken String representing the token of the user logged in
   * @returns     A Promise of a list of all workspaces after either
   *              success or failure on creating the workspace
   */
  async createWorkspaces(
    workspaceName: string,
    url: string,
    dbPath: string,
    bearerToken: string,
  ): Promise<Array<string>> {
    const options = {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${bearerToken}`,
      },
      body: `{}`,
    };

    try {
      const avjPut = new Ajv();
      const validatePut = avjPut.compile(putResponseSchema);
      // put the workspace to the database
      let putWorkspaceResponse: putResponse = await typedFetch<putResponse>(
        url + dbPath + `/${workspaceName}`,
        options,
      );
      if (!validatePut(putWorkspaceResponse)) {
        slog.error("wokrspace validation error");
        throw new Error("Error putting workspace");
      }
      // put the channels collection into the db
      let putWorkspaceChannelsResponse: putResponse =
        await typedFetch<putResponse>(
          `${url}${dbPath}/${workspaceName}/channels/`,
          options,
        );
      if (!validatePut(putWorkspaceChannelsResponse)) {
        slog.error("wokrspace validation error");
        throw new Error("Error putting workspace");
      }
      slog.info(
        "",
        ["workspace response", putWorkspaceResponse.uri],
        ["channels response", putWorkspaceChannelsResponse],
      );
      // if both are successful, add it to the array to be displayed
      //allWorkspaces.push(workspaceName);
    } catch (error: unknown) {
      slog.info("couldn't put workspace in database", ["Error", error]);
      throw error;
    }
    //}
    return await this.getWorkspaces(bearerToken, url, dbPath);
  }

  /** Gets all workspaces in the database. authorize must have been called
   *  before this method.
   * @param bearerToken String representing the token of the user logged in
   * @param url  String representing the url of the database host to call to
   * @param dbPath String representing path to the top level database
   * @returns   A Promise of a list of all workspaces
   */
  async getWorkspaces(
    bearerToken: string,
    url: string,
    dbPath: string,
  ): Promise<Array<string>> {
    const options = {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${bearerToken}`,
      },
    };
    const ajv = new Ajv();
    const validate = ajv.compile(arrayOfDocSchema);
    var workspaces = await typedFetch<Array<DbDocument>>(
      url + dbPath + `/`,
      options,
    );
    if (!validate(workspaces)) {
      slog.error("Validate Arrray");

      throw new Error("Could not validate wokrspace request from Server");
    }

    var workspaceArray: Array<string> = new Array();
    const ajv1 = new Ajv();
    const validateChannel = ajv1.compile(docSchema);

    workspaces.forEach((workspace: DbDocument) => {
      if (!validateChannel(workspace)) {
        slog.error("validate worksapce", ["worksapce", workspace]);
        throw new Error("Could not validate workspace request from Server");
      }
      var name = workspace.path.slice(1);
      workspaceArray.push(name);
    });
    return workspaceArray;
  }

  /** Removes a workspace from the database
   *
   * @param bearerToken     An authorization token for the database
   * @param url             The url of the database
   * @param dbPath          The path to the database relative to the url
   * @param workspaceName   The name of the workspace to be deleted
   * @returns               A promise that is fulfulled if the request was
   *                        attempted (ie no error).
   */
  async deleteWorkspace(
    bearerToken: string,
    url: string,
    dbPath: string,
    workspaceName: string,
  ): Promise<void> {
    const options = {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${bearerToken}`,
      },
    };

    await emptyFetch(`${url}${dbPath}/${workspaceName}`, options);
  }
}
