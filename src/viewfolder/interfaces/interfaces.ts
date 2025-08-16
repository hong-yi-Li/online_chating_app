/**
 *  The representation of what extension should look like
 */
export interface Extension {
  /**
   * Boolean indicate whether we use the extension.
   */
  group23?: boolean;
}
/**
 *  The representation of what object the reations from the contents of a post
 *  should look like
 */
export interface Reactions {
  /**
   * Array of strings representing the users who reacted smile to the post
   */
  smile?: Array<string>;
  /**
   * Array of strings representing the users who reacted frown to the post
   */
  frown?: Array<string>;
  /**
   *  Array of strings representing the users who reacted like to the post
   */
  like?: Array<string>;
  /**
   * Array of strings representing the users who reacted celebrate to the post
   */
  celebrate?: Array<string>;
}
