/**
 * This file contains all the customer events we defined for the project.
 */

// Event to display post content inside channel.
export type DisplayPostEvent = {
  workSpaceName: string;
  channelName: string;
};

// Event to create a new channel.
export type CreateChannelEvent = {
  workSpaceName: string;
};

// Event to refresh channel bar.
export type RefreshChannelEvent = {
  workSpaceName: string;
};

// Event to delete channel.
export type DeleteChannelEvent = {
  workSpaceName: string;
  channelName: string;
};

// Event to handle user login.
export type LoginEvent = {};

// Event to handle user logout.
export type LogoutEvent = {};

// Event to dismiss the error box.
export type DismissEvent = {};

// Event to change the status of anonymous.
export type AnonymousEvent = {};

// Event to display workspaces.
export type ShowWorkSpaceEvent = {};

// Event to display reply box for each post.
export type DisplayReplyBoxEvent = {
  replyBoxId: string;
  replyTextId: string;
};

// Event to create new post.
export type NewPostEvent = {
  parent: string;
  channelName: string;
};

// Event to create reply post.
export type ReplyPostEvent = {
  parent: string;
  channelName: string;
  replyTextId: string;
  replyBoxId: string;
};

// Event to modify text area based on user operation.
export type PostButtonEvent = {
  textInput: HTMLTextAreaElement;
  id: string;
};

// Event to update reactions.
export type ReactionEvent = {
  parent: string;
  channelName: string;
  id: string;
};

// Event to delete workspace.
export type DeleteWorkSpaceEvent = {
  workSpaceName: string;
};

// Event to display content inside workspace.
export type DisplayChannelEvent = {
  workSpaceName: string;
};

// Event to create a new workspace.
export type CreateWorkSpaceEvent = {};

// Event to refresh workspace bar.
export type RefreshWorkSpaceEvent = {};

// Event to display the error of existing workspace.
export type WorkSpaceAlreadyExistEvent = {};

// Event to display the error of existing channel.
export type ChannelAlreadyExistEvent = {};

// Event to change scroll to post bottom.
export type ScrollEvent = {};

// Event to change scroll to post bottom.
export type SSERefreshEvent = {
  channel: string;
  workspace: string;
};

/**
 *  The all the customer events that should send to main.
 */
declare global {
  interface DocumentEventMap {
    loginEvent: CustomEvent<LoginEvent>;
    displayPostEvent: CustomEvent<DisplayPostEvent>;
    createChannelEvent: CustomEvent<CreateChannelEvent>;
    refreshChannelEvent: CustomEvent<RefreshChannelEvent>;
    deleteChannelEvent: CustomEvent<DeleteChannelEvent>;
    logoutEvent: CustomEvent<LogoutEvent>;
    dismissEvent: CustomEvent<DismissEvent>;
    anonymousEvent: CustomEvent<AnonymousEvent>;
    showWorkSpaceEvent: CustomEvent<ShowWorkSpaceEvent>;
    displayReplyBoxEvent: CustomEvent<DisplayReplyBoxEvent>;
    newPostEvent: CustomEvent<NewPostEvent>;
    replyPostEvent: CustomEvent<ReplyPostEvent>;
    postButtonEvent: CustomEvent<PostButtonEvent>;
    reactionEvent: CustomEvent<ReactionEvent>;
    deleteWorkSpaceEvent: CustomEvent<DeleteWorkSpaceEvent>;
    displayChannelEvent: CustomEvent<DisplayChannelEvent>;
    createWorkSpaceEvent: CustomEvent<CreateWorkSpaceEvent>;
    refreshWorkSpaceEvent: CustomEvent<RefreshWorkSpaceEvent>;
    workSpaceAlreadyExistEvent: CustomEvent<WorkSpaceAlreadyExistEvent>;
    channelAlreadyExistEvent: CustomEvent<ChannelAlreadyExistEvent>;
    scrollEvent: CustomEvent<ScrollEvent>;
    sseRefreshEvent: CustomEvent<SSERefreshEvent>;
  }
}
