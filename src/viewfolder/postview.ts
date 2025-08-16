/**
 * This file handles the post views of the Program. It is the place to
 * dynamically display the web post components to users when we get the
 * data from database. And displays all other users requirements related to
 * post.
 */
import { ViewPostNode } from "./classes/postNode";
import { PostBarComponent } from "./components/postBarComponent";

/**
 * This is the post views, which is the place to
 * dynamically display the web post components to users when we get the
 * data from database. And displays all other users requirements related to
 * post.
 */
export class PostView {
  /**
   * This function creates the post bar that includes all the posts
   * and all the web parts that related to posts.
   *
   * @param currentChannelName         Name of the current channel
   * @param postarray                  An array that contains all the posts
   *
   */
  createPostElements(
    currentChannelName: string,
    postarray: Array<ViewPostNode>,
    reply_open: string,
    scrollPosition: number,
    text_id: string,
    msg: string,
  ): void {
    // Go the the post component and create posts.
    const PostComponentElement = document.querySelector("post-component");
    if (PostComponentElement instanceof PostBarComponent) {
      PostComponentElement.createPostElements(
        currentChannelName,
        postarray,
        reply_open,
        scrollPosition,
        text_id,
        msg,
      );
    }
  }

  /**
   * This function empty the post bar.
   */
  emptyPostElement(): void {
    // Go the the post component and empty post bar.
    const PostComponentElement = document.querySelector("post-component");
    if (PostComponentElement instanceof PostBarComponent) {
      PostComponentElement.emptyPostElement();
    }
  }

  /**
   * This function adjust the position of the reply box and post input box.
   *
   * @param replyBoxId            the id of the reply box to adjust
   */
  adjustReplyBox(replyBoxId: string): void {
    // Change the reply box.
    let replyBox = document.getElementById(replyBoxId) as HTMLParagraphElement;
    if (replyBox.style.display == "none") {
      replyBox.style.display = "block";
    } else {
      replyBox.style.display = "none";
    }
    // Change the post input box.
    let postBox = document.getElementById("input-box") as HTMLParagraphElement;
    let displayBox = document.getElementById(
      "posts-container",
    ) as HTMLParagraphElement;
    if (postBox.style.display == "none") {
      postBox.style.display = "block";
      displayBox.style.height = "400px";
    } else {
      postBox.style.display = "none";
      displayBox.style.height = "600px";
    }
  }

  /**
   * This function adds text style to the input text area.
   *
   * @param id                  type of text style to add
   * @param textInput           the text box to add text style
   */
  handleInputButton(textInput: HTMLTextAreaElement, id: string): void {
    if (id === "bold" || id === "italic") {
      addTextHelper(id, textInput);
    } else if (id === "link") {
      addLinkHelper(textInput);
    } else if (id === "newLine") {
      textInput.value += "<br>";
    } else {
      textInput.value = textInput.value + `:${id}:`;
    }
  }

  /**
   * This function scrolls to the bottom of the post box.
   */
  scrollToBottom(): void {
    const postBox = document.getElementById("posts-container");
    if (postBox) {
      // Scroll to the bottom of the element.
      postBox.scrollTop = postBox.scrollHeight;
    } else {
      console.error("post box not found.");
    }
  }
}

/**
 * This is a helper function that adds link to the input text area.
 *
 * @param textInput           the text box to add link
 */
function addLinkHelper(textInput: HTMLTextAreaElement): void {
  // Find the place to add link.
  const start = textInput.selectionStart;
  const end = textInput.selectionEnd;
  if (start === null || end === null) {
    return;
  }
  // Let the user to enter the link URL.
  const selectedText = textInput.value.substring(start, end);
  const url = prompt("Enter the URL:");
  if (url) {
    // Add link to the text.
    const beforeText = textInput.value.substring(0, start);
    const afterText = textInput.value.substring(end);
    const markdownLink = `[${selectedText}](${url})`;
    textInput.value = beforeText + markdownLink + afterText;
  }
}

/**
 * This is a helper function that adds text style to the input text area.
 *
 * @param id                  type of text style to add
 * @param textInput           the text box to add text style
 */
function addTextHelper(id: string, textInput: HTMLTextAreaElement): void {
  // Find the place to change text style.
  const start = textInput.selectionStart;
  const end = textInput.selectionEnd;
  if (start === null || end === null) {
    return;
  }
  // Change the text style.
  const selectedText = textInput.value.substring(start, end);
  if (id === "bold") {
    textInput.value =
      textInput.value.substring(0, start) +
      "**" +
      selectedText +
      "**" +
      textInput.value.substring(end);
  } else {
    textInput.value =
      textInput.value.substring(0, start) +
      "*" +
      selectedText +
      "*" +
      textInput.value.substring(end);
  }
}
