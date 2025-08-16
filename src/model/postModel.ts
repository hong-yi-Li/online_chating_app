/**
 * Package representing the Post Model part of Model
 */
import { typedFetch } from "./fetch";
import { slog } from "./../slog";
import { PostNode } from "./classes/PostNode";
import { PostJSON } from "./classes/PostJSON";
import Ajv from "ajv";
import arrayOfDocSchema from "./../../schemas/arrayOfDoc.json";
import PostSchema from "./../../schemas/Post.json";
import putResponseSchema from "./../../schemas/putResponse.json";
import patchResponseSchema from "./../../schemas/patchResponse.json";
import {
  Post,
  putResponse,
  patchResponse,
  patchOperation,
} from "./interfaces/interfaces";

/**
 *  A class encapsulating all the behavior for posts in the database
 */
export class postModel {
  /**
   * Gets all Posts in a channel. Makes a request to the database and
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
  async getChannelPosts(
    workspace: string,
    channel: string,
    bearerToken: string,
    url: string,
    dbPath: string,
  ): Promise<Array<PostNode>> {
    // Initialize options for http request
    const options = {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${bearerToken}`,
      },
    };

    // Send get request of all Posts
    const posts = await typedFetch<Array<Post>>(
      `${url}${dbPath}/${workspace}/channels/${channel}/posts/`,
      options,
    );

    const ajv = new Ajv();
    const validateArrayPost = ajv.compile(arrayOfDocSchema);
    if (!validateArrayPost(posts)) {
      throw new Error("Error validating array of posts");
    }

    slog.info("posts response", ["", posts.toString()]);

    // Convert list of posts trees
    const insertedPosts: Map<string, PostNode> = new Map<string, PostNode>();
    const parentToChildren: Map<string, Array<PostNode>> = new Map<
      string,
      Array<PostNode>
    >();

    // Eventual return value
    let postsArray: Array<PostNode> = new Array();
    const ajv1 = new Ajv();
    const validateGetPost = ajv1.compile(PostSchema);
    for (let i: number = 0; i < posts.length; i++) {
      // for each post
      let post: Post = posts[i];
      if (!validateGetPost(posts[i])) {
        slog.error("post validation", ["post", posts[i]]);
        throw new Error("Could not Validate Post from Server");
      }
      //slog.info("Level " + i.toString(), ["post", post]);
      // Construct node and store as inserted
      let postNode = new PostNode(
        post.path,
        post.meta.createdBy,
        post.doc.msg,
        post.meta.createdAt,
        post.doc.parent,
        post.doc.extensions,
        post.doc.reactions,
      );
      insertedPosts.set(post.path, postNode);

      // if the post is a top level post
      if (post.doc.parent == undefined || post.doc.parent === "") {
        postsArray.push(postNode);
      } else {
        // otherwise just add to mapping that stores parentage
        if (parentToChildren.has(post.doc.parent)) {
          // case where a child has already been found
          let childrenArr = parentToChildren.get(post.doc.parent);
          if (childrenArr == undefined) {
            slog.error("tried to get parent that wasn't in the tree");
            throw new Error("tried to get parent that wasn't in the tree");
          }
          childrenArr.push(postNode);
        } else {
          // Init new arr
          let childrenArr: Array<PostNode> = new Array();
          childrenArr.push(postNode);
          parentToChildren.set(post.doc.parent, childrenArr);
        }
      }
    } // end of for loop

    // After all parentage is known, connect all children
    parentToChildren.forEach((children, parent) => {
      let parentNode = insertedPosts.get(parent);
      if (parentNode == undefined) {
        slog.error("THIS SHOULDNT HAPPEN");
        throw new Error();
      }
      parentNode.children = children;
    });

    // Sort tree by creation time, in each level
    this.sortPosts(postsArray);
    //slog.info("inserted posts ", ["postnodes", insertedPosts]);

    return postsArray;
  }

  /** Puts a new post in the designated database with the designated fields
   *
   * @param msg         The message of the post to be inserted
   * @param workspace   The workspace where the post is to be inserted
   * @param channel     The channel where the post is to be inserted
   * @param anonymous   Whether the post should be displayed as anonymous
   * @param bearerToken A valid authorization token for the database
   * @param url         The url of where the database is
   * @param dbPath      The relative path from the url to the database
   * @param parent      The parent of the post, empty if it's not a reply
   * @returns           All of the posts in the channel after the addition of the
   *                    new post
   */
  async putPost(
    msg: string,
    workspace: string,
    channel: string,
    anonymous: boolean,
    bearerToken: string,
    url: string,
    dbPath: string,
    parent?: string,
  ): Promise<Array<PostNode>> {
    const body = new PostJSON(msg, anonymous, parent);

    // Initialize options for http request
    const options = {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${bearerToken}`,
      },
      body: JSON.stringify(body),
    };

    slog.info(
      `posts name ${url}${dbPath}/${workspace}/channels/${channel}/posts/`,
    );
    // Send put request of post
    const posts = await typedFetch<putResponse>(
      `${url}${dbPath}/${workspace}/channels/${channel}/posts/`,
      options,
    );
    const ajvPost = new Ajv();
    const validatePostPost = ajvPost.compile(putResponseSchema);
    if (!validatePostPost(posts)) {
      throw new Error("Error putting post using post");
    }

    return this.getChannelPosts(workspace, channel, bearerToken, url, dbPath);
  }

  /**
   * Method to Sort an Array of PostNodes by the time they were created at.
   * With the most recent created postnode first.
   *
   * @param Array of PostNode to be sorted
   *
   */
  sortPosts(posts: Array<PostNode>): void {
    // sort this array
    posts.sort((post1, post2) => post1.createdAt - post2.createdAt);

    posts.forEach((post) => {
      // for each node, if it has children, recurse
      if (post.children.length > 1) {
        this.sortPosts(post.children);
      }
    });
  }

  /** Adds a reaction to the database with the given parameters
   *
   * @param reaction      The name of the reaction
   * @param postPath      The path of the post in the database that is being
   *                      reacted to
   * @param username      The name of the user that is reacting
   * @param url           The url of the database
   * @param dbPath        The path of the database relative to the url
   * @param bearerToken   An authorization token for the database
   * @returns             A promise of whether the reaction was added
   */
  async addReaction(
    reaction: string,
    postPath: string,
    username: string,
    url: string,
    dbPath: string,
    bearerToken: string,
  ): Promise<boolean> {
    const emptyReactions = {};
    // operation to ensure reaction object exists
    const addReactionsObj: patchOperation = {
      op: "ObjectAdd",
      path: `/reactions`,
      value: emptyReactions,
    };
    // operation to add to specific reaction array if it doesn't already exist
    const addReactionArr: patchOperation = {
      op: "ObjectAdd",
      path: `/reactions/${reaction}`,
      value: [],
    };
    // operation to add username to specific reaction array if it doesn't exist
    const addUsernameToArr: patchOperation = {
      op: "ArrayAdd",
      path: `/reactions/${reaction}`,
      value: username,
    };

    const patchOpsArr = new Array<patchOperation>();

    patchOpsArr.push(addReactionsObj);
    patchOpsArr.push(addReactionArr);
    patchOpsArr.push(addUsernameToArr);

    // Initialize options for http request
    const options1 = {
      method: "PATCH",
      headers: {
        accept: "*/*",
        "Content-Type": "application/json",
        Authorization: `Bearer ${bearerToken}`,
      },
      body: JSON.stringify(patchOpsArr),
    };

    const path1 = `${url}${dbPath}${postPath}`;

    slog.info("object add request body", ["body", options1.body]);
    slog.info("object add request path", ["path", path1]);

    let response1 = await typedFetch<patchResponse>(path1, options1);
    slog.info("patch object add response", ["response", response1]);
    let ajvPatch = new Ajv();
    let validatePatch = ajvPatch.compile(patchResponseSchema);
    if (!validatePatch(response1)) {
      throw new Error("Error Patching in add react");
    }

    return !response1.patchFailed;
  }

  /** Deletes a reaction from the database with the given parameters
   *
   * @param reaction      The name of the reaction
   * @param postPath      The path of the post in the database that the reaction
   *                      is being removed from
   * @param username      The name of the user that is deleting the reaction
   * @param url           The url of the database
   * @param dbPath        The path of the database relative to the url
   * @param bearerToken   An authorization token for the database
   * @returns             A promise of whether the reaction was removed
   */
  async deleteReaction(
    reaction: string,
    postPath: string,
    username: string,
    url: string,
    dbPath: string,
    bearerToken: string,
  ) {
    const removeUsernameFromArr = {
      op: "ArrayRemove",
      path: `/reactions/${reaction}`,
      value: username,
    };

    const patchOpsArr: Array<patchOperation> = new Array<patchOperation>();

    patchOpsArr.push(removeUsernameFromArr);

    // Initialize options for http request
    const options1 = {
      method: "PATCH",
      headers: {
        accept: "*/*",
        "Content-Type": "application/json",
        Authorization: `Bearer ${bearerToken}`,
      },
      body: JSON.stringify(patchOpsArr),
    };

    const path1 = `${url}${dbPath}${postPath}`;

    slog.info("object add request body", ["body", options1.body]);
    slog.info("object add request path", ["path", path1]);

    let response1: patchResponse = await typedFetch<patchResponse>(
      path1,
      options1,
    );
    let ajvPatch = new Ajv();
    let validatePatch = ajvPatch.compile(patchResponseSchema);
    if (!validatePatch(response1)) {
      throw new Error("Error Patching in delete react");
    }
    return !response1.patchFailed;
  }
}
