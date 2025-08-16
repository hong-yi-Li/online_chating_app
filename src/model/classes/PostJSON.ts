/**
 * Package representing the POSTJSON Class
 */
import { Extension, Reactions } from "../interfaces/interfaces";
/**
 * Class Representing a Post object that can be used as a JSON value
 */
export class PostJSON {
  /**
   *  The message of a post
   */
  msg: string;
  /**
   * The parent of the post, it will be empty or undefined if post has no parent i.e
   * Its a toplevel post. It will have a parent if its a reply to a post.
   */
  parent?: string;

  /**
   *  An object containing all the users that have reacted to this post
   */
  reactions?: Reactions;

  /**
   *  An object containing the information used for extensions
   */
  extensions?: Extension;

  /**
   * @constructor
   * @param msg       The message to put in the post
   * @param anonymous Boolean indicating if the post should be anonymous or not
   * @param parent    The path of the parent post in the database
   * @param reactions Object containing the different reactions and the users who have reacted to each of the reactions
   */
  constructor(
    msg: string,
    anonymous: boolean,
    parent?: string,
    reactions?: Reactions,
  ) {
    this.msg = msg;
    this.parent = parent;
    this.reactions = reactions;
    if (this.extensions != undefined) {
      this.extensions.group23 = anonymous;
    } else {
      this.extensions = { group23: anonymous };
    }
  }
}
