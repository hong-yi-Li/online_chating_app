/**
 * Package representing the POSTNode Class
 */
import { Reactions, Extension } from "./../interfaces/interfaces";
/**
 *  PostNode is a class used to encapsulate all of the information needed for a
 *  Post to be displayed on the webpage.
 */
export class PostNode {
  /**
   *  A string that is the path of the post in the database
   */
  path: string;
  /**
   *  An array of PostNodes that are the replies of this post
   */
  children: Array<PostNode>;
  /**
   *  The number of miliseconds since 1970, Jan 1 at the time this post was
   *  created
   */
  createdAt: number;
  /**
   * string representing the actual message inside the post
   */
  msg: string;
  /**
   * string representing the user who created the post
   */
  author: string;
  /**
   * A string of the path of the parent in the database, can be an empty string
   * or undefined if no parent exists
   */
  parent?: string;
  /**
   * A reaction object containing the reactions of the post
   */
  reactions?: Reactions;

  /**
   *  An object containing the data needed for implementing extensions
   */
  extensions?: Extension;

  /**
   *  An object containing if the user this postNode is associated with has
   *  reacted with the given reaction
   */
  UsersReaction: {
    frown: boolean;
    smile: boolean;
    like: boolean;
    celebrate: boolean;
  };

  /**
   * @constructor
   * @param path      The path of the post
   * @param author    The username of the user who posted the post
   * @param msg       The string that is the contents of the post
   * @param createdAt The time in milliseconds since 1970, Jan 1 at the time the
   *                  post was created
   * @param parent    The path of the post which this is replying to, if it is
   * @param anonymous If the post should be displayed anonymously
   * @param reactions An object that contains the reactions to this post
   */
  constructor(
    path: string,
    author: string,
    msg: string,
    createdAt: number,
    parent: string,
    anonymous?: Extension,
    reactions?: Reactions,
  ) {
    this.path = path;
    this.author = author;
    this.msg = msg;
    this.createdAt = createdAt;
    this.children = new Array<PostNode>();
    this.parent = parent;
    this.reactions = reactions;
    this.extensions = anonymous;
    this.UsersReaction = {
      frown: false,
      smile: false,
      like: false,
      celebrate: false,
    };

    if (reactions != undefined) {
      if (this.reactions?.celebrate != undefined) {
        if (this.reactions?.celebrate?.indexOf(this.author) > -1) {
          this.UsersReaction.celebrate = true;
        }
      }
      if (this.reactions?.like != undefined) {
        if (this.reactions?.like?.indexOf(this.author) > -1) {
          this.UsersReaction.like = true;
        }
      }
      if (this.reactions?.smile != undefined) {
        if (this.reactions?.smile?.indexOf(this.author) > -1) {
          this.UsersReaction.smile = true;
        }
      }
      if (this.reactions?.frown != undefined) {
        if (this.reactions?.frown?.indexOf(this.author) > -1) {
          this.UsersReaction.frown = true;
        }
      }
    }
  }
}
