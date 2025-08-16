/**
 * Package represenitng the Model of the MVC. Branches out to Authorization Model, Channel Model, Workspace Model and Post Model
 */
import { slog } from "./../slog";
import { authorizeModel } from "./authorizeModel";
import { workspaceModel } from "./workspaceModel";
import { channelModel } from "./channelModel";
import { postModel } from "./postModel";
import { PostNode } from "./classes/PostNode";

/**
 *  Model is the model of the webpage in the model-view-controller paradigm
 */
export class Model {
  /**
   *  A string of the url of where the database is located
   */
  private url: string;
  /**
   *  The path to the authorization route relative to url
   */
  private authPath: string;
  /**
   * Path to the database we are accessing relative to the url
   */
  private dbPath: string;
  /**
   * string representing the bearer token of the user logged in. Is initialized
   * in the constructor, authorize must be called for this field to be
   * initialized
   */
  private bearerToken: string;
  /**
   * string representing the username of the user logged in
   */
  private username?: string;
  /**
   * AbortController make sure that the user does not get unnecessary Server Sent Events
   * Such as if a user switches to another channel he should not get Server Sent Events
   * from the previous channel he was in
   */
  private ctrlToPrevChannel?: AbortController;

  private postsModel: postModel;

  private workspacesModel: workspaceModel;

  private channelsModel: channelModel;

  private authorizerModel: authorizeModel;

  /**
   * @constructor
   * @param url       The url of where the database is located
   * @param authPath  The path relative to the url where the authorization
   *                  request is sent
   * @param dbPath    The path relative to the url where the database is
   */
  constructor(url: string, authPath: string, dbPath: string) {
    this.url = url;
    this.authPath = authPath;
    this.dbPath = dbPath;
    this.bearerToken = "";
    this.postsModel = new postModel();
    this.workspacesModel = new workspaceModel();
    this.channelsModel = new channelModel();
    this.authorizerModel = new authorizeModel();
    //this.anonymous = false;
  }

  /** Authorize sends an auth request to the database at the authPath and
   *  returns the response.
   *
   * @param username  The username of the user to be authorized
   * @returns         A Promise of the authResponse (which is just a token)
   */
  async authorize(username: string): Promise<string> {
    let bearerToken: string = await this.authorizerModel.authorizeName(
      username,
      this.url,
      this.authPath,
    );
    this.username = username;
    this.bearerToken = bearerToken;
    return bearerToken;
  }

  /**
   * Logs out the current user from the database
   *
   * @returns     A void Promise that resolves if the operation was successful
   */
  async logout(): Promise<void> {
    if (this.username == undefined) {
      slog.error("username was undefined when logout was called");
      throw new Error("invalid logout");
    }

    await this.authorizerModel.logoutUser(
      this.username,
      this.url,
      this.authPath,
      this.bearerToken,
    );
    this.bearerToken = "";
  }

  /** createWorkspace creates a workspace with the given name. Is unsuccesful
   *  if a workspace called name already exists. authorize must have been called
   *  before this method
   *
   * @param name  The name of the workspace to be created.
   * @returns     A Promise of a list of all workspaces after either
   *              success or failure on creating the workspace
   */
  async createWorkspace(name: string): Promise<Array<string>> {
    return await this.workspacesModel.createWorkspaces(
      name,
      this.url,
      this.dbPath,
      this.bearerToken,
    );
  }

  /** Gets all workspaces in the database. authorize must have been called
   *  before this method.
   *
   * @returns   A Promise of a list of all workspaces
   */
  async getWorkspaces(): Promise<Array<string>> {
    return await this.workspacesModel.getWorkspaces(
      this.bearerToken,
      this.url,
      this.dbPath,
    );
  }
  /** Gets all channels in a workspace the database. authorize must have been
   *  called before this method. Will throw an error from the fetch request if
   *  the workspace doesn't exist
   *
   * @param workspace   The name of the workspace to get all channels from.
   * @returns           A Promise of a list of all channels in the workspace.
   */
  async getChannels(workspace: string): Promise<Array<string>> {
    return await this.channelsModel.getWorkspaceChannels(
      workspace,
      this.bearerToken,
      this.url,
      this.dbPath,
    );
  }
  /** PutChannel creates a channe with the given name in the given workspace. Is unsuccesful
   *  if a workspace called name already exists. authorize must have been called
   *  before this method
   *
   * @param name  The name of the Channel to be created.
   * @param workspace The name of the workspace to create the channel in
   * @returns     A Promise of a list of all workspaces after either
   *              success or failure on creating the workspace
   */
  async putChannel(name: string, workspace: string): Promise<Array<string>> {
    return await this.channelsModel.createChannel(
      name,
      workspace,
      this.url,
      this.dbPath,
      this.bearerToken,
    );
  }
  /**
   * Method to get all Posts in a channel. Makes a request to the database and
   * gets all posts in a specific channel of a specific workspace. Throws Error
   * if workspace or channel does not exist.
   *
   * @param: workspace: string representing the name of the workspace where the
   *                    post is
   * @param: channel: string representing the name of the channel inside
   *                  "workspace" which contains the posts we need
   * @returns:        a Promise of an Array of all the PostNodes inside the
   *                  channel inside the workspace
   */
  async getPosts(workspace: string, channel: string): Promise<Array<PostNode>> {
    return await this.postsModel.getChannelPosts(
      workspace,
      channel,
      this.bearerToken,
      this.url,
      this.dbPath,
    );
  }
  /**
  * Method to create a new Post inside a channel, inside a workspace. 
  * 
  @params msg: string representing the message inside the post.
  @params parent: representing the parent of the post, can be undefined ot empty if post is in the toplevel.
  @params worksapceName: string representing name of the workspace where the post is going to go.
  @params channelName: string representing the  name of the channel where the post is going to go.
  @params anonymous: boolean indicating if the post should be anonymous or not.

  @returns  a Promise of an Array of all the PostNodes inside the
   *        channel inside the workspace.
  */
  async createPost(
    msg: string,
    parent: string,
    workspaceName: string,
    channelName: string,
    anonymous: boolean,
  ): Promise<Array<PostNode>> {
    return await this.postsModel.putPost(
      msg,
      workspaceName,
      channelName,
      anonymous,
      this.bearerToken,
      this.url,
      this.dbPath,
      parent,
    );
  }
  /**
 * Method to remove a specific workspace.
 @params workspaceName: string representing the name of the worksapce to be removed.
 @return an Empty promise.
 */
  async removeWorkspace(workspaceName: string): Promise<void> {
    return await this.workspacesModel.deleteWorkspace(
      this.bearerToken,
      this.url,
      this.dbPath,
      workspaceName,
    );
  }
  /**
 * Method to remove a specific channel
 @params channelName: string representing the name of the channel to be removed.
 @params workspaceName: string representing the name of the workspace where the channel to be removed is in.
 @return an Empty promise.
 */

  async removeChannel(
    channelName: string,
    workspaceName: string,
  ): Promise<void> {
    return await this.channelsModel.deleteChannel(
      channelName,
      workspaceName,
      this.url,
      this.dbPath,
      this.bearerToken,
    );
  }
  /**
   * Method to subscribe to a channel inside a workspace
   @params channelName: name of the channel to subscribe to
   @params workspaceName: name of the workspace where the channel is
   @returns an Empty promise
   */

  async subscribe(channelName: string, workspaceName: string): Promise<void> {
    let newAbortController: AbortController =
      await this.channelsModel.subscribeToChannel(
        channelName,
        workspaceName,
        this.url,
        this.dbPath,
        this.bearerToken,
        this,
      );
    this.ctrlToPrevChannel = newAbortController;
  }
  /**
   * A Method to do a specific reaction to a Post
   @params reaction: string indicating the type of reaction to perform
   @params postPath: string indicating the path to the post that the user is reacting to
   @returns A Promise of a boolean indicating if the reaction was added

   */

  async react(reaction: string, postPath: string): Promise<boolean> {
    if (this.username == undefined) {
      slog.error("username was undefined when react was called");
      throw new Error("invalid react");
    }
    slog.info("in model.react", ["reaction", reaction]);
    return await this.postsModel.addReaction(
      reaction,
      postPath,
      this.username,
      this.url,
      this.dbPath,
      this.bearerToken,
    );
  }
  /**
   * A Method to unreact to a Post
   @params reaction: string indicating the type of reaction to unreact from
   @params postPath: string indicating the path to the post that the user is unreacting to
   @returns A Promise of a boolean indicating if the reaction was removed
   */
  async unreact(reaction: string, postPath: string): Promise<boolean> {
    if (this.username == undefined) {
      slog.error("username was undefined when unreact was called");
      throw new Error("invalid unreact");
    }
    return await this.postsModel.deleteReaction(
      reaction,
      postPath,
      this.username,
      this.url,
      this.dbPath,
      this.bearerToken,
    );
  }
  /**
   * Method to unsubscribe a channel the user has subscribed to accrding to the abort controller defined
   */
  abort() {
    if (this.ctrlToPrevChannel !== undefined) {
      this.ctrlToPrevChannel.abort();
      this.ctrlToPrevChannel = undefined;
    }
  }
}
