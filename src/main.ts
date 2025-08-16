import { slog } from "./slog";
import { Model } from "./model/model";
import { PostNode } from "./model/classes/PostNode";
import { View } from "./viewfolder/view";
import { typedFetch } from "./model/fetch";
import { putResponse, authResponse } from "./model/interfaces/interfaces";

import {
  LoginEvent,
  DeleteWorkSpaceEvent,
  DisplayChannelEvent,
  CreateChannelEvent,
  DisplayPostEvent,
  RefreshChannelEvent,
  DeleteChannelEvent,
  DisplayReplyBoxEvent,
  NewPostEvent,
  ReplyPostEvent,
  PostButtonEvent,
  ReactionEvent,
  SSERefreshEvent,
} from "./viewfolder/events/customerEvents";
//import { stringify } from "ajv";

/**
 * Declare names and types of environment variables.
 */
declare const process: {
  env: {
    DATABASE_HOST: string;
    DATABASE_PATH: string;
    AUTH_PATH: string;
  };
};

async function setUp(): Promise<boolean> {
  try {
    // authorize
    const options1 = {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: `{"username": "start"}`,
    };

    // Send auth request
    let token = await typedFetch<authResponse>(
      process.env.DATABASE_HOST + "/" + process.env.AUTH_PATH,
      options1,
    );

    // put in
    const options = {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token.token}`,
      },
      body: `{}`,
    };

    await typedFetch<putResponse>(
      process.env.DATABASE_HOST + process.env.DATABASE_PATH,
      options,
    );
  } catch (error: unknown) {
    return false;
  }

  return true;
}

/**
 * Inital entry to point of the application.
 */
function main(): void {
  slog.info("Using database", [
    "database",
    `${process.env.DATABASE_HOST}${process.env.DATABASE_PATH}`,
  ]);
  setUp();
}

/* Register event handler to run after the page is fully loaded. */
document.addEventListener("DOMContentLoaded", () => {
  main();

  // Initialize Model and View.
  const model = new Model(
    process.env.DATABASE_HOST,
    process.env.AUTH_PATH,
    process.env.DATABASE_PATH,
  );

  const view = new View();

  let reply_open = false;
  let opened_id = "";
  let text_id = "";
  let anonymous = false;
  let reactionCheck: Map<string, boolean> = new Map();

  // Display the login Bar.
  view.displayLoginBar();
  view.displayNavBarElements("");
  view.displayLogout();

  // Handle the login event.
  document.addEventListener(
    "loginEvent",
    function (evt: CustomEvent<LoginEvent>) {
      handleLogin(model, view);
    },
  );

  // Handle the logout event.
  document.addEventListener("logoutEvent", function () {
    handleLogout(model, view);
    view.emptyChannelElement();
    view.emptyPostElement();
    view.emptyWorkSpaceElement();
  });

  // Handle the logout event.
  document.addEventListener("showWorkSpaceEvent", function () {
    view.closeAlertBox();
    handleShowWorkspace(model, view);
  });

  // Handle the logout event.
  document.addEventListener("refreshWorkSpaceEvent", function () {
    view.closeAlertBox();
    model
      .getWorkspaces()
      .then((response: Array<string>) => {
        view.createWorkSpaceElements(response);
      })
      .catch((error: Error) => {
        slog.error("couldn't get workspaces from database", ["error", error]);
      });
  });

  document.addEventListener(
    "refreshChannelEvent",
    function (evt: CustomEvent<RefreshChannelEvent>) {
      view.closeAlertBox();
      view.emptyPostElement();
      // Get channels inside the workspace.
      const channels: Promise<Array<string>> = model.getChannels(
        evt.detail.workSpaceName,
      );

      channels
        .then((response: Array<string>) => {
          slog.info("array of channels: ", ["", response.toString()]);
          view.createChannelElements(evt.detail.workSpaceName, response);
        })
        .catch((error: Error) => {
          slog.error("error in refresh", ["error", error]);
          view.displayAlertBox("Couldn't get workspaces");
          view.emptyChannelElement();
          view.emptyPostElement();
          return;
        });
    },
  );

  //Handle the delete workspace event.
  document.addEventListener(
    "deleteWorkSpaceEvent",
    function (evt: CustomEvent<DeleteWorkSpaceEvent>) {
      view.closeAlertBox();
      handleDeleteWorkspace(evt.detail.workSpaceName, model, view);
    },
  );

  document.addEventListener(
    "deleteChannelEvent",
    function (evt: CustomEvent<DeleteChannelEvent>) {
      view.closeAlertBox();
      handleDeleteChannel(
        evt.detail.workSpaceName,
        evt.detail.channelName,
        model,
        view,
      );
    },
  );

  // Handle the display workspace event.
  document.addEventListener(
    "displayChannelEvent",
    function (evt: CustomEvent<DisplayChannelEvent>) {
      view.closeAlertBox();
      handleDisplayChannels(evt.detail.workSpaceName, model, view);
    },
  );

  // Handle the display channel event.
  document.addEventListener(
    "displayPostEvent",
    function (evt: CustomEvent<DisplayPostEvent>) {
      view.closeAlertBox();
      slog.info("workspace name", ["workspace", evt.detail.workSpaceName]);
      // subscribe to channel
      console.log("line 213");
      handleDisplayPosts(
        evt.detail.workSpaceName,
        evt.detail.channelName,
        model,
        view,
        "",
        -1,
        "",
        "",
      );
      ssePosts(evt.detail.channelName, evt.detail.workSpaceName, model, view);
    },
  );

  // Handle the create workspace event.
  document.addEventListener("createWorkSpaceEvent", function () {
    view.closeAlertBox();
    handleCreateWorkspace(model, view);
  });

  // Handle the create workspace event.
  document.addEventListener(
    "createChannelEvent",
    function (evt: CustomEvent<CreateChannelEvent>) {
      view.closeAlertBox();
      handleCreateChannel(model, view, evt.detail.workSpaceName);
    },
  );

  // Handle the display reply box event.
  document.addEventListener(
    "displayReplyBoxEvent",
    function (evt: CustomEvent<DisplayReplyBoxEvent>) {
      if (reply_open) {
        if (opened_id == evt.detail.replyBoxId) {
          view.adjustReplyBox(evt.detail.replyBoxId);
          reply_open = false;
          opened_id = "";
          text_id = "";
        } else {
          view.adjustReplyBox(opened_id);
          view.adjustReplyBox(evt.detail.replyBoxId);
          reply_open = true;
          opened_id = evt.detail.replyBoxId;
          text_id = evt.detail.replyTextId;
        }
      } else {
        view.adjustReplyBox(evt.detail.replyBoxId);
        reply_open = true;
        opened_id = evt.detail.replyBoxId;
        text_id = evt.detail.replyTextId;
      }
    },
  );

  document.addEventListener(
    "newPostEvent",
    function (evt: CustomEvent<NewPostEvent>) {
      handleCreatePost(
        evt.detail.channelName,
        evt.detail.parent,
        model,
        view,
        anonymous,
      );
    },
  );

  document.addEventListener(
    "replyPostEvent",
    function (evt: CustomEvent<ReplyPostEvent>) {
      let result = handleReplyPost(
        evt.detail.channelName,
        evt.detail.parent,
        evt.detail.replyTextId,
        model,
        view,
        anonymous,
      );
      if (result) {
        view.adjustReplyBox(evt.detail.replyBoxId);
        reply_open = false;
        opened_id = "";
      }
    },
  );

  document.addEventListener(
    "postButtonEvent",
    function (evt: CustomEvent<PostButtonEvent>) {
      view.handleInputButton(evt.detail.textInput, evt.detail.id);
    },
  );

  document.addEventListener(
    "reactionEvent",
    function (evt: CustomEvent<ReactionEvent>) {
      slog.info("reaction event handling in progress");
      if (reactionCheck.has(evt.detail.id + evt.detail.parent)) {
        if (reactionCheck.get(evt.detail.id + evt.detail.parent)) {
          handleReaction(evt.detail.parent, evt.detail.id, model, false);
          reactionCheck.set(evt.detail.id + evt.detail.parent, false);
        } else {
          handleReaction(evt.detail.parent, evt.detail.id, model, true);
          reactionCheck.set(evt.detail.id + evt.detail.parent, true);
        }
      } else {
        handleReaction(evt.detail.parent, evt.detail.id, model, true);
        reactionCheck.set(evt.detail.id + evt.detail.parent, true);
      }
    },
  );

  document.addEventListener("dismissEvent", function () {
    view.closeAlertBox();
  });

  document.addEventListener("anonymousEvent", function () {
    if (anonymous) {
      anonymous = false;
    } else {
      anonymous = true;
    }
    view.handleAnonymous();
  });

  document.addEventListener("workSpaceAlreadyExistEvent", function () {
    view.displayAlertBox("Work space already exists.");
  });

  document.addEventListener("channelAlreadyExistEvent", function () {
    view.displayAlertBox("Channel already exists.");
  });

  document.addEventListener("scrollEvent", function () {
    view.scrollToBottom();
  });

  document.addEventListener(
    "sseRefreshEvent",
    function (evt: CustomEvent<SSERefreshEvent>) {
      // // Get workspace name.
      // const workSpaceElement = document.getElementById(
      //   "curWorkSpaceName",
      // ) as HTMLParagraphElement;
      // const workSpaceName = workSpaceElement.innerHTML;
      // // Get channel name.
      // const channelElement = document.getElementById(
      //   "curChannelName",
      // ) as HTMLSpanElement;
      // const channelName = channelElement.innerHTML;
      slog.info("value of reply open111", ["value", reply_open]);
      const postBox = document.getElementById("posts-container");
      let scrollPosition = -1;
      if (postBox) {
        scrollPosition = postBox.scrollTop;
      } else {
        console.error("Post box not found.");
      }

      if (reply_open) {
        const postInputBoxElement = document.getElementById(
          text_id,
        ) as HTMLTextAreaElement;
        const msg = postInputBoxElement.value;

        if (scrollPosition != -1) {
          handleDisplayPosts(
            evt.detail.workspace,
            evt.detail.channel,
            model,
            view,
            opened_id,
            scrollPosition,
            text_id,
            msg,
          );
        } else {
          handleDisplayPosts(
            evt.detail.workspace,
            evt.detail.channel,
            model,
            view,
            opened_id,
            -1,
            "",
            "",
          );
        }
      } else {
        if (scrollPosition != -1) {
          handleDisplayPosts(
            evt.detail.workspace,
            evt.detail.channel,
            model,
            view,
            "",
            scrollPosition,
            "",
            "",
          );
        } else {
          handleDisplayPosts(
            evt.detail.workspace,
            evt.detail.channel,
            model,
            view,
            "",
            -1,
            "",
            "",
          );
        }
      }
    },
  );
});

/**
 * Handles user login.
 *
 * @param model       the model object used to authorize the login
 */
function handleLogin(model: Model, view: View) {
  // Get the user name and check if it is null.
  const userNameElement = document.getElementById(
    "userName",
  ) as HTMLInputElement;
  const userName = userNameElement.value;
  if (userName == "") {
    view.displayAlertBox("Please enter your user name.");
    return;
  }
  // Login to the database.
  model
    .authorize(userName)
    .then(() => {
      // Display the navBar after login
      view.displayNavBarElements(userName);
    })
    .catch(() => {
      slog.error("couldn't authorize user", ["username", userName]);
      view.displayAlertBox("Error logging in. Database may be down.");
    });
}

/**
 * Handles creating a new workspace when user clicks new workspace from view
 *
 * @param model              the model object where the workspace will be
 *                           updated
 * @param view               the view object where the workspace will be
 *                           displayed
 */
function handleCreateWorkspace(model: Model, view: View) {
  // Get the new workspace name from user input.
  const workSpaceElement = document.getElementById(
    "newWorkSpace",
  ) as HTMLInputElement;
  const workSpaceName = workSpaceElement.value;
  if (workSpaceName == "") {
    view.displayAlertBox("Please enter work space name.");
    return;
  }

  let workspaces: Promise<Array<string>> = model.createWorkspace(workSpaceName);
  workspaces
    .then((response: Array<string>) => {
      // view.createWorkSpaceElements(response);
      handleDisplayChannels(workSpaceName, model, view);
    })
    .catch((error: Error) => {
      // Error in putting to database.
      slog.info("couldn't put " + workSpaceName + " to the database", [
        "error",
        error,
      ]);
      view.displayAlertBox(
        "Workspace already exists. Please refresh workspaces",
      );
    });
}

/**
 * Handles delete workspace.
 *
 * @param workSpaceName      the name of the workspace to be delete
 * @param model              the model object where the workspace will be
 *                           deleted
 * @param view               the view object where the workspace will be
 *                           no longer be displayed
 */
function handleDeleteWorkspace(
  workSpaceName: string,
  model: Model,
  view: View,
): void {
  model
    .removeWorkspace(workSpaceName)
    .then(() => {
      let workspaces: Promise<Array<string>> = model.getWorkspaces();
      workspaces
        .then((response: Array<string>) => {
          view.createWorkSpaceElements(response);
        })
        .catch(() => {
          // couldnt get workspaces to be displayed
          view.displayAlertBox("Couldn't display workspaces");
          slog.error("error in displaying workspace after deletion");
        });
    })
    .catch(() => {
      // workspace was already removed, so to the user should be the same as deleting
      view.displayAlertBox(
        "Workspace already deleted by other users. Please refresh workspaces",
      );
    });
  view.emptyChannelElement();
  view.emptyPostElement();
}

/**
 * Handles display workspace. Displays all the channels in the workspace.
 *
 * @param workSpaceName      the name of the workspace to be display
 * @param model              the model object where the workspace will be
 *                           retrieved from
 * @param view               the view object where the workspace will be
 *                           displayed
 */
function handleDisplayChannels(
  workSpaceName: string,
  model: Model,
  view: View,
): void {
  view.displayWorkSpace();
  view.emptyPostElement();
  view.emptyChannelElement();

  // make sure to unsubscribe from sse's
  model.abort();
  // Get channels inside the workspace.
  const channels: Promise<Array<string>> = model.getChannels(workSpaceName);

  channels
    .then((response: Array<string>) => {
      slog.info("array of channels: ", ["", response.toString()]);
      view.createChannelElements(workSpaceName, response);
    })
    .catch((error: Error) => {
      slog.error("workspace: " + workSpaceName + " doesn't exist", [
        "error",
        error,
      ]);
      view.displayAlertBox(
        "Workspace doesn't exist. Please refresh workspaces",
      );
      view.emptyChannelElement();
      view.emptyPostElement();
      return;
    });
  // Empty the posts when we close the channel and switch to another workspace.
}

/**
 * Handles display posts. Displays all the posts inside a channel.
 *
 * @param workSpaceName      the name of the workspace that contains the channel
 * @param channelName        the name of the channel to be displayed
 * @param model              the model object where the channels will be
 *                           retrieved from
 * @param view               the view object where the channels will be
 *                           displayed
 */
function handleDisplayPosts(
  workspaceName: string,
  channelName: string,
  model: Model,
  view: View,
  reply_open: string,
  scrollPosition: number,
  text_id: string,
  msg: string,
): void {
  // Get posts from the database
  slog.info("ssePOST in Main", ["DP", "before"]);

  const postNodes: Promise<Array<PostNode>> = model.getPosts(
    workspaceName,
    channelName,
  );
  slog.info("ssePOST in Main", ["DP", "after"]);
  // Display posts.
  postNodes
    .then((posts: Array<PostNode>) => {
      slog.info("array of PostNodes: ", ["", posts.toString()]);

      view.createPostElements(
        channelName,
        posts,
        reply_open,
        scrollPosition,
        text_id,
        msg,
      );
      //ssePosts(channelName, workspaceName, model, view);
      //view.scrollToBottom();
    })
    .catch((error: Error) => {
      slog.error("workspace: " + workspaceName + " doesn't exist", [
        "error",
        error,
      ]);
      view.displayAlertBox("Channel doesn't exist. Please refresh channels");
      return;
    });
}

function handleCreatePost(
  channelName: string,
  parent: string,
  model: Model,
  view: View,
  anonymous: boolean,
): void {
  // Get post message.
  const postInputBoxElement = document.getElementById(
    "post-input",
  ) as HTMLTextAreaElement;
  const msg = postInputBoxElement.value;
  if (msg == "") {
    view.displayAlertBox("Please enter a message.");
    return;
  }
  // Get workspace name.
  const workSpaceElement = document.getElementById(
    "curWorkSpaceName",
  ) as HTMLParagraphElement;
  const workSpaceName = workSpaceElement.innerHTML;
  slog.info(`msg: ${msg}  anonymous status: ${anonymous}`);

  model
    .createPost(msg, parent, workSpaceName, channelName, anonymous)
    .then((response: Array<PostNode>) => {
      view.createPostElements(channelName, response, "", -1, "", "");
      //view.scrollToBottom();
    })
    .catch((error: Error) => {
      view.displayAlertBox("Couldn't post message");
      slog.error("Creating Post Error", ["error", error]);
      console.log("line 635");
      //handleDisplayPosts(workSpaceName, channelName, model, view, '', -1, "", "");
    });
}

function handleReplyPost(
  channelName: string,
  parent: string,
  replyTextId: string,
  model: Model,
  view: View,
  anonymous: boolean,
): boolean {
  // Get post message.
  const postInputBoxElement = document.getElementById(
    replyTextId,
  ) as HTMLTextAreaElement;
  const msg = postInputBoxElement.value;
  if (msg == "") {
    view.displayAlertBox("Please enter a message.");
    return false;
  }
  // Get workspace name.
  const workSpaceElement = document.getElementById(
    "curWorkSpaceName",
  ) as HTMLParagraphElement;
  const workSpaceName = workSpaceElement.innerHTML;

  model
    .createPost(msg, parent, workSpaceName, channelName, anonymous)
    .then((response: Array<PostNode>) => {
      view.createPostElements(channelName, response, "", -1, "", "");
    })
    .catch((error: Error) => {
      view.displayAlertBox("Couldn't post message");
      slog.error("Creating Post Error", ["error", error]);
      console.log("line 670");
      //handleDisplayPosts(workSpaceName, channelName, model, view, '', -1, "", "");
    });
  return true;
}

/**
 * Handles create channels
 *
 * @param model              the model object where the channel will be
 *                           updated
 * @param view               the view object where the channel will be
 *                           displayed
 */
function handleCreateChannel(model: Model, view: View, workspaceName: string) {
  const channelElement = document.getElementById(
    "newChannel",
  ) as HTMLInputElement;
  const channelName = channelElement.value;
  if (channelName == "") {
    view.displayAlertBox("Please enter channel name.");
    return;
  }
  let curWorkSpaceNameElement = document.getElementById(
    "curWorkSpaceName",
  ) as HTMLSpanElement;

  if (curWorkSpaceNameElement.textContent != null) {
    model
      .putChannel(channelName, workspaceName)
      .then((response: Array<string>) => {
        view.createChannelElements(workspaceName, response);
        //handleDisplayPosts(workspaceName, channelName, model, view);
        //ssePosts(workspaceName, channelName, model,view)
      })
      .catch((error: Error) => {
        view.displayAlertBox("Channel already exists. Please refresh channels");
        slog.error(
          `Couldn't create channel: ${channelName} in workspace: ${workspaceName}`,
          ["error", error],
        );
      });
  }
}

/**
//  * Handles delete channels.
//  *
//  * @param channelName        the name of the channel to be delete
//  * @param model              the model object where the channel will be 
//  *                           deleted
//  * @param view               the view object where the channel will no no longer
//  *                           be displayed
//  */
function handleDeleteChannel(
  workSpaceName: string,
  channelName: string,
  model: Model,
  view: View,
): void {
  model
    .removeChannel(channelName, workSpaceName)
    .then(() => {
      let channels: Promise<Array<string>> = model.getChannels(workSpaceName);

      channels
        .then((response: Array<string>) => {
          slog.info("array of channels: ", ["", response.toString()]);
          view.createChannelElements(workSpaceName, response);
        })
        .catch((error: Error) => {
          slog.error("workspace: " + workSpaceName + " doesn't exist", [
            "error",
            error,
          ]);
          view.emptyChannelElement();
          view.emptyPostElement();
          view.displayAlertBox("Couldn't d");
          return;
        });
    })
    .catch(() => {
      // workspace was already removed, so to the user should be the same as deleting
      view.displayAlertBox(
        "Channel has already deleted by other users. Please refresh Channels",
      );
      // let workspaces: Promise<Array<string>> = model.getWorkspaces();
      // workspaces.then((response: Array<string>) => {
      //   view.createWorkSpaceElements(response);
      // }).catch(() => { // couldnt get workspaces to be displayed
      //   slog.error("error in displaying workspace after deletion")
      // })
    });
  view.emptyPostElement();
}

/**
 * Handles user log log out.
 *
 * @param model             the model object
 */
function handleLogout(model: Model, view: View) {
  // unsubscribe
  model.abort();

  model.logout();
  view.displayLogout();

  // Log the user out from database.
  // Will be implement later.
}

/**
 * Handles display workspace. Displays all the workspaces inside the database
 *
 * @param model              the model object
 * @param view               the view object
 */
function handleShowWorkspace(model: Model, view: View) {
  view.displayWorkSpace();
  model
    .getWorkspaces()
    .then((response: Array<string>) => {
      view.createWorkSpaceElements(response);
    })
    .catch((error: Error) => {
      view.displayAlertBox("Couldn't connect to database");
      slog.error("couldn't get workspaces from database", ["error", error]);
    });
}
function ssePosts(
  channelName: string,
  workspaceName: string,
  model: Model,
  view: View,
): void {
  model.subscribe(channelName, workspaceName);
}

function handleReaction(
  postPath: string,
  reactionId: string,
  model: Model,
  addReaction: boolean,
) {
  slog.info(
    "reacting",
    ["removing reaction", addReaction],
    ["reaction", reactionId],
  );

  if (addReaction) {
    handleAddReaction(postPath, reactionId, model);
  } else {
    handleRemoveReaction(postPath, reactionId, model);
  }
}

function handleAddReaction(
  postPath: string,
  reactionId: string,
  model: Model,
): void {
  // remove -post from reaction ID
  let reaction = reactionId.split("-")[0];

  slog.info("reaction", ["reaction is", reaction]);
  model
    .react(reaction, postPath)
    .then((response: boolean) => {
      slog.info("succesfully reacted with " + reactionId);
    })
    .catch((error: Error) => {
      slog.error("unable to react due to error", ["error", error]);
    });
}

function handleRemoveReaction(
  postPath: string,
  reactionId: string,
  model: Model,
) {
  // remove -post from reaction ID
  let reaction = reactionId.split("-")[0];

  model
    .unreact(reaction, postPath)
    .then((response: boolean) => {
      slog.info("Unreact Response", ["response", response]);
    })
    .catch(() => {
      slog.error("Error in removing reaction: " + reaction);
    });
}
