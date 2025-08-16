/**
 * Package defining all the interfaces used in Model
 */
export interface authResponse {
  token: string /**Token: string representing a token for a user */;
}

/**
 *  The represenation of what object a PUT response from the database should
 *  look like
 */
export interface putResponse {
  /**
   * string representing the uri in the response of a PUT request
   */
  uri: string;
}

/**
 *  The represenation of what object the metadata of a document should look like
 */
export interface Metadata {
  /**
   * number representing the time the document was created at
   */
  createdAt: number;
  /**
   * String representing the user who created the document
   */
  createdBy: string;
  /**
   * number representing the time the document was last modified at
   */
  lastModifiedAt: number;
  /**
   * String representing the user who last modified the document
   */
  lastModifiedBy: string;
}
/**
 *  Representation of the information needed for our extension
 */
export interface Extension {
  /**
   *  A boolean designating if the post should be displayed as anonymous
   */
  group23?: boolean;
}

/**
 *  The represenation of what object the contents of a post should look like
 */
export interface DocContent {
  /**
   * msg:  String represenitng the msg inside the post
   */
  msg: string;
  /**
   * parent:  String representing the parent of the post is blank or undefined if no parent exists
   */
  parent: string;
  /**
   * reactions:  A Reactions object repesenting the reactions of a post, empty or undefined if no reactions exist
   */
  reactions?: Reactions;
  /**
   * extensions: An object repesenting the extensions of a post
   */
  extensions?: Extension;
}

/**
 *  The representation of what object a document from the database should look
 *  like
 */
export interface DbDocument {
  /**
   * path: String represenitng path of the Document
   */
  path: string;
  /**
   * doc:  String represenitng the conents of the Document
   */
  doc: string;
  /**
   * meta: A MetaData object representing metadata for the document
   */
  meta: Metadata;
}

/**
 *  The representation of what object a post from the database should look like
 */
export interface Post {
  /**
   *  String representing path of the Post
   */
  path: string;
  /**
   * A DocContent Object representing the contents of the Post
   */
  doc: DocContent;
  /**
   *  A MetaData object representing metadata for the Post
   */
  meta: Metadata;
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

/**
 * representation of what a response from a PATCH operation to the database look like
 */
export interface patchResponse {
  /** string representing the path where the patch operation was done */
  uri: string;
  /**Boolean indicating weather the patch failed or not */
  patchFailed: boolean;
  /**string representing if patches were applied */
  message: string;
}

/**Representation of what the input for a PATCH operation should look like */
export interface patchOperation {
  /**String representing the operation to perform on the document */
  op: string;
  /**Path of the JSON object inside the document we want to modify i.e run op on*/
  path: string;
  /**Object representing how to modify the required JSON object */
  value: Object;
}

/**
 * Aborter representing the control abbort
 */
export interface aborter {
  /** make sure the abort controller is empty i.e void*/
  abort: () => void;
}
