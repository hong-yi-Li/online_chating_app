/**
 * Package representing the Channel Model part of Model
 */
import { typedFetch, emptyFetch } from "./fetch";
import { slog } from "./../slog";
import { putResponse, DbDocument, aborter } from "./interfaces/interfaces";
import Ajv from "ajv";
import arrayOfDocSchema from "./../../schemas/arrayOfDoc.json";
import docSchema from "./../../schemas/document.json";
import putResponseSchema from "./../../schemas/putResponse.json";
import { fetchEventSource } from "@microsoft/fetch-event-source";
import sseSchema from "./../../schemas/sse.json";

/**
 *  A class encapsulating all the behavior for channels in the database
 */
export class channelModel {
  /** Subscribes to the channel in the database to live update
   *
   * @param channelName     The channel to subscribe to
   * @param workspaceName   The workspace that the channel is in
   * @param url             The url of the database
   * @param dbPath          The path to the database relative to the url
   * @param bearerToken     A valid authorization token for the database
   * @param displayPosts    A function that displays the posts
   * @param abortController The abort controller for a previous subscription
   * @returns               The abort controller for the newly established
   *                        subscription
   */
  async subscribeToChannel(
    channelName: string,
    workspaceName: string,
    url: string,
    dbPath: string,
    bearerToken: string,
    abort: aborter,
  ): Promise<AbortController> {
    // unsubscribe from previous channel if is one
    abort.abort();

    // subscribe to new channel
    const newAbortController = new AbortController();
    const posts = fetchEventSource(
      `${url}${dbPath}/${workspaceName}/channels/${channelName}/posts/?mode=subscribe`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${bearerToken}`,
        },
        signal: newAbortController.signal,

        onmessage(event: any) {
          const ajvsse = new Ajv();
          const validateSSE = ajvsse.compile(sseSchema);
          if (!validateSSE(event)) {
            throw new Error("Error validating SSE");
          }

          // do function to display, as long as it isn't a no-op
          slog.info("SSE RESPONSE", ["EVENT", event]);
          if (event.event != "") {
            // sendUpdate event
            const sseRefreshEvent = new CustomEvent("sseRefreshEvent", {
              detail: {
                channel: channelName,
                workspace: workspaceName,
              },
            });
            document.dispatchEvent(sseRefreshEvent);
          }
        },
        onerror(error: unknown) {
          slog.info("SSE error", ["error", error]);
        },
      },
    );
    slog.info("Posts", ["posts in sse", posts]);

    return newAbortController;
  }

  /** Gets all channels in a workspace the database. authorize must have been
   *  called before this method. Will throw an error from the fetch request if
   *  the workspace doesn't exist
   *
   * @param workspace     The name of the workspace to get all channels from.
   * @param bearerToken   A valid bearer token for the database
   * @param url           The url of the database
   * @param dbPath        The path to the database relative to the url
   * @returns             A Promise of a list of all channels in the workspace.
   */
  async getWorkspaceChannels(
    workspace: string,
    bearerToken: string,
    url: string,
    dbPath: string,
  ): Promise<Array<string>> {
    // Initialize options for http request
    const options = {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${bearerToken}`,
      },
    };
    const ajv = new Ajv();
    const validate = ajv.compile(arrayOfDocSchema);

    // Send get request of all channels
    const channels = await typedFetch<Array<DbDocument>>(
      `${url}${dbPath}/${workspace}/channels/`,
      options,
    );

    if (!validate(channels)) {
      slog.error("Validate Arrray");

      throw new Error("Could not validate channel request from Server");
    }
    const channelsArray: Array<string> = new Array();
    const ajv1 = new Ajv();
    const validateChannel = ajv1.compile(docSchema);

    // Parse just the name of each channel from response
    channels.forEach((channel: DbDocument) => {
      if (!validateChannel(channel)) {
        slog.error("validate channel", ["channels", channel]);
        throw new Error("Could not validate channel request from Server");
      }
      // shouldn't be an issue, because paths will always have a '/'
      const splitPath = channel.path.split("/");
      slog.info(
        "split path: ",
        ["", splitPath.toString()],
        ["last element in path", splitPath[splitPath.length - 1]],
      );
      channelsArray.push(splitPath[splitPath.length - 1]);
    });

    return channelsArray;
  }

  /** Creates a new channel in the database
   *
   * @param name            The name of the channel to be created
   * @param workspaceName   The name of the workspace of where to create the channel
   * @param url             The url of the database
   * @param dbPath          The path to the database relative to the url
   * @param bearerToken     A valid bearer token for the database
   * @returns               A Promise of all the names of the channels in the
   *                        workspace after the new channel is created.
   */
  async createChannel(
    name: string,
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

    // if (channels.indexOf(name) != -1) {
    //   const channelAlreadyExistEvent = new CustomEvent(
    //     "channelAlreadyExistEvent",
    //     {},
    //   );
    //   document.dispatchEvent(channelAlreadyExistEvent);
    // alert("Channel already exists.");
    //} else {
    try {
      const avjPut = new Ajv();
      const validatePut = avjPut.compile(putResponseSchema);
      // put the channel to the database
      let putChannelResponse: putResponse = await typedFetch<putResponse>(
        `${url}${dbPath}/${workspaceName}` +
          "/channels" +
          `/${name}?timestamp=0`,
        options,
      );
      if (!validatePut(putChannelResponse)) {
        slog.error("channel validation error");
        throw new Error("Error putting channel");
      }
      // put the posts collection into the db
      let putPostResponse: putResponse = await typedFetch<putResponse>(
        `${url}${dbPath}/${workspaceName}/channels/${name}/posts/`,
        options,
      );
      if (!validatePut(putPostResponse)) {
        slog.error("Post collection validation error");
        throw new Error("Error putting posts collection");
      }

      slog.info(
        "",
        ["Channel response", putChannelResponse.uri],
        ["Post response", putPostResponse],
      );
      // if both are successful, add it to the array to be displayed
    } catch (error: unknown) {
      slog.info("couldn't put Channel in database", ["Error", error]);
      throw error;
    }

    return await this.getWorkspaceChannels(
      workspaceName,
      bearerToken,
      url,
      dbPath,
    );
  }

  /** Deletes a channel in the database
   *
   * @param channelName     The name of the channel to be deleted
   * @param workspaceName   The name of the workspace of where the channel exists
   * @param url             The url of the database
   * @param dbPath          The path to the database relative to the url
   * @param bearerToken     A valid bearer token for the database
   * @returns               A Promise of all the names of the channels in the
   *                        workspace after the new channel is created.
   */
  async deleteChannel(
    channelName: string,
    workspaceName: string,
    url: string,
    dbPath: string,
    bearerToken: string,
  ): Promise<void> {
    const options = {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${bearerToken}`,
      },
    };
    await emptyFetch(
      `${url}${dbPath}/${workspaceName}/channels/${channelName}`,
      options,
    );
  }
}

/** Subscribes to the channel in the database to live update
 *
 * @param channelName     The channel to subscribe to
 * @param workspaceName   The workspace that the channel is in
 * @param url             The url of the database
 * @param dbPath          The path to the database relative to the url
 * @param bearerToken     A valid authorization token for the database
 * @param displayPosts    A function that displays the posts
 * @param abortController The abort controller for a previous subscription
 * @returns               The abort controller for the newly established
 *                        subscription
 */
export async function subscribeToChannel(
  channelName: string,
  workspaceName: string,
  url: string,
  dbPath: string,
  bearerToken: string,
  abort: aborter,
): Promise<AbortController> {
  // unsubscribe from previous channel if is one
  abort.abort();

  // subscribe to new channel
  const newAbortController = new AbortController();
  const posts = fetchEventSource(
    `${url}${dbPath}/${workspaceName}/channels/${channelName}/posts/?mode=subscribe`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${bearerToken}`,
      },
      signal: newAbortController.signal,

      onmessage(event: any) {
        const ajvsse = new Ajv();
        const validateSSE = ajvsse.compile(sseSchema);
        if (!validateSSE(event)) {
          throw new Error("Error validating SSE");
        }

        // do function to display, as long as it isn't a no-op
        slog.info("SSE RESPONSE", ["EVENT", event]);
        if (event.event != "") {
          // sendUpdate event
          const sseRefreshEvent = new CustomEvent("sseRefreshEvent", {
            detail: {
              channel: channelName,
              workspace: workspaceName,
            },
          });
          document.dispatchEvent(sseRefreshEvent);
        }
      },
      onerror(error: unknown) {
        slog.info("SSE error", ["error", error]);
      },
    },
  );
  slog.info("Posts", ["posts in sse", posts]);

  return newAbortController;
}
