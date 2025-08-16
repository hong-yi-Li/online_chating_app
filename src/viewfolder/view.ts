/**
 * This file contains all the views, when we want to operate views in main,
 * we go into this file and find the specific view and do the operation.
 */

import { AuthView } from "./authview";
import { NavBarView } from "./navbarview";
import { WorkSpaceView } from "./worskspaceview";
import { ChannelView } from "./channelview";
import { PostView } from "./postview";
import { ViewPostNode } from "./classes/postNode";

/**
 * This is a combination of all the views, when we want to operate views in main,
 * we go into this file and find the specific view and do the operation.
 */
export class View {
  // Declare each view.
  private _authView: AuthView;
  private _navBarView: NavBarView;
  private _workSpaceView: WorkSpaceView;
  private _channelView: ChannelView;
  private _postView: PostView;

  /**
   * This is the constructor of the view class that creates each specific views.
   */
  constructor() {
    this._authView = new AuthView();
    this._navBarView = new NavBarView();
    this._workSpaceView = new WorkSpaceView();
    this._channelView = new ChannelView();
    this._postView = new PostView();
  }

  /**
   * This is function display the login bar when the page get loaded.
   */
  displayLoginBar(): void {
    // Go to the authview and display login bar.
    this._authView.displayLoginBar();
  }

  /**
   * This is function display the result of logout.
   */
  displayLogout(): void {
    // Go to the authview and display logout effect.
    this._authView.displayLogout();
  }

  /**
   * This function display the nav bar after login.
   *
   * @param userName        the login user name
   */
  displayNavBarElements(userName: string): void {
    // Go to the navBarView and display nav bar.
    this._navBarView.displayNavBarElements(userName);
  }

  /**
   * This function hides the alert box when user dismiss it.
   */
  closeAlertBox(): void {
    // Go to the navBarView and close alert box.
    this._navBarView.closeAlertBox();
  }

  /**
   * This function handles the anonymous feature.
   */
  handleAnonymous(): void {
    // Go to the navBarView and handles the anonymous feature.
    this._navBarView.handleAnonymous();
  }

  /**
   * This function show the alert box and display the alert to user.
   *
   * @param content       The alert content to show to user.
   */
  displayAlertBox(content: string): void {
    // Go to the navBarView and display alert box.
    this._navBarView.displayAlertBox(content);
  }

  /**
   * This function creates the workspace bar that includes all the workspaces
   * and all the web parts that related to workspaces.
   *
   * @param workSpaces       An array that contains all the workspace name
   */
  createWorkSpaceElements(workSpaces: string[]): void {
    // Go to the workSpaceView and create workspace bar.
    this._workSpaceView.createWorkSpaceElements(workSpaces);
  }

  /**
   * This function adjust the display of workspace bar, show it to the
   * users or hide it from users based on different user operations.
   */
  displayWorkSpace(): void {
    // Go to the workSpaceView and display workspace bar.
    this._workSpaceView.displayWorkSpace();
  }

  /**
   * This function empty the workspace bar.
   */
  emptyWorkSpaceElement(): void {
    // Go to the channelView and empty workspace bar.
    this._workSpaceView.emptyWorkSpaceElement();
  }

  /**
   * This function creates the channel bar that includes all the channels
   * and all the web parts that related to channels.
   *
   * @param currentWorkspaceName      Name of the current workspace
   * @param channels                  An array that contains all the channels
   */
  createChannelElements(
    currentWorkspaceName: string,
    channels: string[],
  ): void {
    // Go to the channelView and create channel bar.
    this._channelView.createChannelElements(currentWorkspaceName, channels);
  }

  /**
   * This function empty the channel bar.
   */
  emptyChannelElement(): void {
    // Go to the channelView and empty channel bar.
    this._channelView.emptyChannelElement();
  }

  /**
   * This function creates the post bar that includes all the posts
   * and all the web parts that related to posts.
   *
   * @param currentChannelName         Name of the current channel
   * @param postarray                  An array that contains all the posts
   */
  createPostElements(
    currentChannelName: string,
    postarray: Array<ViewPostNode>,
    reply_open: string,
    scrollPosition: number,
    text_id: string,
    msg: string,
  ): void {
    // Go to the postView and create post bar.
    this._postView.createPostElements(
      currentChannelName,
      postarray,
      reply_open,
      scrollPosition,
      text_id,
      msg,
    );
  }

  /**
   * This function empty the post bar.
   */
  emptyPostElement(): void {
    // Go to the postView and empty post bar.
    this._postView.emptyPostElement();
  }

  /**
   * This function adjust the position of the reply box and post input box.
   *
   * @param replyBoxId            the id of the reply box to adjust
   */
  adjustReplyBox(replyBoxId: string): void {
    // Go to the postView and adjust reply box.
    this._postView.adjustReplyBox(replyBoxId);
  }

  /**
   * This function adds text style to the input text area.
   *
   * @param id                  type of text style to add
   * @param textInput           the text box to add text style
   */
  handleInputButton(textInput: HTMLTextAreaElement, id: string): void {
    // Go to the postView and handle input text style.
    this._postView.handleInputButton(textInput, id);
  }

  /**
   * This function scrolls to the bottom of the post box.
   */
  scrollToBottom(): void {
    // Go to the postView and scrolls to the bottom of the post box.
    this._postView.scrollToBottom();
  }
}
