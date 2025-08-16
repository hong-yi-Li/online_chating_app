/**
 * This file is the web component for Post. It displays all the elements
 * in the post bar and add their corresponding event listener.
 */

import { ViewPostNode } from "../classes/postNode";

/**
 * This is the web component for Post. It displays all the elements
 * in the post bar and add their corresponding event listener.
 */
export class PostBarComponent extends HTMLElement {
  /**
   * This is the constructor for PostBarComponent.
   */
  constructor() {
    super();
  }

  /**
   * This function creates the post bar that includes all the posts
   * and all the web parts that related to posts.(reply box, reactions,
   * icons, etc).
   *
   * @param currentChannelName        Name of the current channel
   * @param postarray                 An array that contains all the posts
   */
  createPostElements(
    currentChannelName: string,
    postarray: Array<ViewPostNode>,
    reply_open: string,
    scrollPosition: number,
    text_id: string,
    msg: string,
  ): void {
    // Empty the PostBar.
    this.innerHTML = "";

    // Create the channel span and set its content.
    const channelSpan = document.createElement("p");
    channelSpan.id = "curChannel";
    channelSpan.textContent = "Channel: ";
    channelSpan.setAttribute("aria-label", "curChannel");
    const channelNameSpan = document.createElement("span");
    channelNameSpan.id = "curChannelName";
    channelNameSpan.textContent = currentChannelName;
    channelNameSpan.setAttribute("aria-label", "curChannelName");
    channelSpan.appendChild(channelNameSpan);

    // Create the posts container div.
    const postsContainer = document.createElement("p");
    postsContainer.id = "posts-container";
    postsContainer.setAttribute("aria-label", "posts-container");

    // Iterate the Post array and recursively add Post:
    postarray.forEach((topPost) => {
      createPostHelper(topPost, postsContainer, "post", currentChannelName);
    });

    // Create the input box div
    const inputBox = document.createElement("p");
    inputBox.id = "input-box";
    inputBox.setAttribute("aria-label", "input-box");
    const textArea = document.createElement("textarea");
    textArea.id = "post-input";
    textArea.setAttribute("aria-label", "postInput");
    textArea.placeholder = "Type your post here...";
    textArea.addEventListener("keydown", (event: KeyboardEvent) => {
      // Check for Shift+Enter
      if (event.key === "Enter" && event.shiftKey) {
        const postButtonEvent = new CustomEvent("postButtonEvent", {
          detail: { textInput: textArea, id: "newLine" },
        });
        document.dispatchEvent(postButtonEvent);
      } else if (event.key === "Enter" && !event.shiftKey) {
        const newPostEvent = new CustomEvent("newPostEvent", {
          detail: { parent: "", channelName: currentChannelName },
        });
        document.dispatchEvent(newPostEvent);
      }
    });
    textArea.addEventListener("focus", (event) => {
      const scrollEvent = new CustomEvent("scrollEvent", {
        detail: {},
      });
      document.dispatchEvent(scrollEvent);
    });
    inputBox.appendChild(textArea);

    // Create the container for the formatting buttons
    const formattingButtonsDiv = document.createElement("p");
    formattingButtonsDiv.className = "formatting-buttons";
    formattingButtonsDiv.setAttribute("aria-label", "formatting-buttons");
    // Create and append each button
    const buttonInfo = [
      { id: "bold", icon: "mdi:format-bold" },
      { id: "italic", icon: "mdi:format-italic" },
      { id: "link", icon: "material-symbols:link" },
      { id: "smile", icon: "bx:smile" },
      { id: "frown", icon: "mingcute:sad-line" },
      { id: "like", icon: "mdi:like-outline" },
      { id: "celebrate", icon: "mingcute:celebrate-line" },
      { id: "post-submit", text: "Post" },
    ];

    buttonInfo.forEach((info) => {
      const button = document.createElement("button");
      button.className = info.id;
      button.setAttribute("aria-label", info.id);

      if (info.icon) {
        // Create iconify-icon element for buttons with icons
        const icon = document.createElement("iconify-icon");
        icon.setAttribute("icon", info.icon);
        icon.setAttribute("aria-label", "icon");
        button.addEventListener("click", (event) => {
          const postButtonEvent = new CustomEvent("postButtonEvent", {
            detail: { textInput: textArea, id: info.id },
          });
          document.dispatchEvent(postButtonEvent);
        });
        button.appendChild(icon);
      } else {
        if (info.text) {
          // Set text for buttons without icons
          button.innerHTML = info.text;
          button.addEventListener("click", (event) => {
            const newPostEvent = new CustomEvent("newPostEvent", {
              detail: { parent: "", channelName: currentChannelName },
            });
            document.dispatchEvent(newPostEvent);
          });
        }
      }

      // Append the button to the formatting buttons div
      formattingButtonsDiv.appendChild(button);
    });

    // Append the formatting buttons div to the container
    inputBox.appendChild(formattingButtonsDiv);
    // Append created elements to the PostBar element
    this.appendChild(channelSpan);
    this.appendChild(postsContainer);
    this.appendChild(inputBox);

    // replyBox-/e/channels/nn/posts/_JJiy_bMa5Rb5dj8fqak
    // Change the reply box.
    if (scrollPosition != -1) {
      if (reply_open != "") {
        let replyBox = document.getElementById(
          reply_open,
        ) as HTMLParagraphElement;
        if (replyBox.style.display == "none") {
          replyBox.style.display = "block";
        } else {
          replyBox.style.display = "none";
        }
        // Change the post input box.
        let postBox = document.getElementById(
          "input-box",
        ) as HTMLParagraphElement;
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

        const postInputBoxElement = document.getElementById(
          text_id,
        ) as HTMLTextAreaElement;
        postInputBoxElement.value = msg;
      }

      const postC = document.getElementById("posts-container");
      if (postC) {
        // Scroll to the bottom of the element.
        postC.scrollTop = scrollPosition;
      } else {
        console.error("post box not found.");
      }
    }
  }

  /**
   * This function empty the post bar.
   */
  emptyPostElement(): void {
    // Empty the post Bar.
    this.innerHTML = "";
  }
}

// Define the new post component.
customElements.define("post-component", PostBarComponent);

/**
 * This is a helper function that creates new posts. It takes a PostNode
 * Object representing the post to be create and add it as a new post in
 * the postCotainer.
 *
 * @param curPost               PostNode representing the post to put
 * @param postsContainer        place to put new post
 * @param postClass             show whether this is a reply or top post
 * @param currentChannelName    Name of the current channel
 */
function createPostHelper(
  curPost: ViewPostNode,
  postsContainer: HTMLParagraphElement,
  postClass: string,
  currentChannelName: string,
) {
  // Create the container for the current post.
  const postDiv = document.createElement("p");
  postDiv.className = postClass;
  postDiv.id = curPost.path;
  postDiv.setAttribute("aria-label", curPost.path);

  // Create content.
  const postContentDiv = document.createElement("div");
  postContentDiv.className = "post-content";
  postContentDiv.setAttribute("aria-label", "post-content");
  const postAuthorP = document.createElement("p");
  postAuthorP.className = "post-author";
  postAuthorP.setAttribute("aria-label", "post-author");
  // Create the paragraph element for the author.

  if (curPost.extensions !== undefined) {
    if (curPost.extensions.group23 !== undefined) {
      if (curPost.extensions.group23) {
        postAuthorP.textContent = "Anonymous User  ";
      } else {
        postAuthorP.textContent = curPost.author + "  ";
      }
    } else {
      postAuthorP.textContent = curPost.author + "  ";
    }
  } else {
    postAuthorP.textContent = curPost.author + "  ";
  }

  // Create the span element for the timestamp.
  const timestampSpan = document.createElement("span");
  timestampSpan.className = "post-timestamp";
  timestampSpan.setAttribute("aria-label", "post-timestamp");
  timestampSpan.textContent = convertMillisecondsToTimestamp(curPost.createdAt);
  postAuthorP.appendChild(timestampSpan);

  // Create Post message.
  const postMessageP = document.createElement("p");
  postMessageP.className = "post-message";
  postMessageP.setAttribute("aria-label", "post-message");
  postMessageP.innerHTML = reformatPost(curPost.msg);

  const reactionsDiv = document.createElement("p");
  reactionsDiv.className = "reactions";
  reactionsDiv.setAttribute("aria-label", "reactions");

  postContentDiv.appendChild(postAuthorP);
  postContentDiv.appendChild(postMessageP);
  postContentDiv.appendChild(reactionsDiv);

  // Post buttons to be add.
  const postButtonsDiv = document.createElement("p");
  postButtonsDiv.className = "post-buttons";
  postButtonsDiv.setAttribute("aria-label", "post-buttons");
  const buttons = [
    { id: "smile-post", class: "reaction-buttons", icon: "bx:smile" },
    { id: "frown-post", class: "reaction-buttons", icon: "mingcute:sad-line" },
    { id: "like-post", class: "reaction-buttons", icon: "mdi:like-outline" },
    {
      id: "celebrate-post",
      class: "reaction-buttons",
      icon: "mingcute:celebrate-line",
    },
    { id: "reply", text: "Reply", className: "reply-btn" },
  ];

  // Create buttons and append to post buttons div
  buttons.forEach((btnInfo) => {
    const button = document.createElement("button");
    button.className = btnInfo.id;
    button.id = btnInfo.id + curPost.path;
    button.setAttribute("aria-label", btnInfo.id);

    // Check if it is reaction button or reply button
    if (btnInfo.icon) {
      const icon = document.createElement("iconify-icon");
      icon.setAttribute("icon", btnInfo.icon);
      icon.setAttribute("aria-label", btnInfo.id);
      button.addEventListener("click", (event) => {
        const reactionEvent = new CustomEvent("reactionEvent", {
          detail: {
            parent: curPost.path,
            channelName: currentChannelName,
            id: btnInfo.id,
          },
        });
        document.dispatchEvent(reactionEvent);
      });

      //button.style.backgroundColor = "#000000";

      const count = document.createElement("span");
      // Update reactions.
      if (curPost.reactions === undefined) {
        count.innerHTML = "0";
      } else {
        if (btnInfo.id === "smile-post") {
          if (curPost.reactions.smile !== undefined) {
            count.innerHTML = curPost.reactions.smile.length.toString();
          } else {
            count.innerHTML = "0";
          }
        } else if (btnInfo.id === "frown-post") {
          if (curPost.reactions.frown !== undefined) {
            count.innerHTML = curPost.reactions.frown.length.toString();
          } else {
            count.innerHTML = "0";
          }
        } else if (btnInfo.id === "like-post") {
          if (curPost.reactions.like !== undefined) {
            count.innerHTML = curPost.reactions.like.length.toString();
          } else {
            count.innerHTML = "0";
          }
        } else if (btnInfo.id === "celebrate-post") {
          if (curPost.reactions.celebrate !== undefined) {
            count.innerHTML = curPost.reactions.celebrate.length.toString();
          } else {
            count.innerHTML = "0";
          }
        }
      }
      // Update buttons.
      button.appendChild(icon);
      postButtonsDiv.appendChild(button);
      postButtonsDiv.appendChild(count);
    } else if (btnInfo.text) {
      button.textContent = btnInfo.text;
      if (btnInfo.className) {
        button.className = btnInfo.className;
      }
      button.addEventListener("click", (event) => {
        const displayReplyBoxEvent = new CustomEvent("displayReplyBoxEvent", {
          detail: {
            replyBoxId: "replyBox-" + curPost.path,
            replyTextId: "replyText-" + curPost.path,
          },
        });
        document.dispatchEvent(displayReplyBoxEvent);
      });
      postButtonsDiv.appendChild(button);
    }
  });

  // Post reply box (hidden by default)
  const postReplyBoxDiv = document.createElement("p");
  postReplyBoxDiv.className = "post reply box";
  postReplyBoxDiv.id = "replyBox-" + curPost.path;
  postReplyBoxDiv.setAttribute("aria-label", "post reply box");
  postReplyBoxDiv.style.display = "none";

  // Post reply textarea
  const textarea = document.createElement("textarea");
  textarea.className = "post-reply";
  textarea.id = "replyText-" + curPost.path;
  textarea.setAttribute("aria-label", "replyInput");
  textarea.placeholder = "Type your reply here...";
  textarea.addEventListener("keydown", (event: KeyboardEvent) => {
    // Check for Shift+Enter
    if (event.key === "Enter" && event.shiftKey) {
      const postButtonEvent = new CustomEvent("postButtonEvent", {
        detail: { textInput: textarea, id: "newLine" },
      });
      document.dispatchEvent(postButtonEvent);
    } else if (event.key === "Enter" && !event.shiftKey) {
      const replyPostEvent = new CustomEvent("replyPostEvent", {
        detail: {
          parent: curPost.path,
          channelName: currentChannelName,
          replyTextId: "replyText-" + curPost.path,
          replyBoxId: "replyBox-" + curPost.path,
        },
      });
      document.dispatchEvent(replyPostEvent);
    }
  });
  postReplyBoxDiv.appendChild(textarea);

  // Reply buttons (similar process as post buttons)
  const replyButtonsDiv = document.createElement("div");
  replyButtonsDiv.className = "reply-buttons";
  replyButtonsDiv.setAttribute("aria-label", "reply-buttons");
  // Create and append each button
  const replyButtonInfo = [
    { id: "bold", icon: "mdi:format-bold" },
    { id: "italic", icon: "mdi:format-italic" },
    { id: "link", icon: "material-symbols:link" },
    { id: "smile", icon: "bx:smile" },
    { id: "frown", icon: "mingcute:sad-line" },
    { id: "like", icon: "mdi:like-outline" },
    { id: "celebrate", icon: "mingcute:celebrate-line" },
    { id: "reply-submit", text: "Submit" },
  ];

  replyButtonInfo.forEach((info) => {
    const button = document.createElement("button");
    button.setAttribute("aria-label", info.id);
    button.className = info.id;

    if (info.icon) {
      // Create iconify-icon element for buttons with icons
      const icon = document.createElement("iconify-icon");
      icon.setAttribute("icon", info.icon);
      icon.setAttribute("aria-label", info.id);
      button.addEventListener("click", (event) => {
        const postButtonEvent = new CustomEvent("postButtonEvent", {
          detail: { textInput: textarea, id: info.id },
        });
        document.dispatchEvent(postButtonEvent);
      });
      button.appendChild(icon);
    } else {
      if (info.text) {
        // Set text for buttons without icons
        button.innerHTML = info.text;
        button.addEventListener("click", (event) => {
          const replyPostEvent = new CustomEvent("replyPostEvent", {
            detail: {
              parent: curPost.path,
              channelName: currentChannelName,
              replyTextId: "replyText-" + curPost.path,
              replyBoxId: "replyBox-" + curPost.path,
            },
          });
          document.dispatchEvent(replyPostEvent);
        });
      }
    }

    // Append the button to the formatting buttons div
    replyButtonsDiv.appendChild(button);
  });

  // Append the reply buttons div to the post reply box div
  postReplyBoxDiv.appendChild(replyButtonsDiv);

  // Append all main children to the post div
  postDiv.appendChild(postContentDiv);
  postDiv.appendChild(postButtonsDiv);

  // Recursively add its children.
  if (curPost.children.length != 0) {
    // Not a leaf node keep adding it children.
    curPost.children.forEach((childPost) => {
      createPostHelper(childPost, postDiv, "post reply", currentChannelName);
    });
  }
  postDiv.appendChild(postReplyBoxDiv);
  // Finally, append the post div to the posts container
  postsContainer.appendChild(postDiv);
}

/**
 * This is a helper function that takes a number that is the milliseconds and
 * convert it to a timestamp.
 *
 * @param milliseconds           the timestamp represent in milliseconds
 * @returns                      a string representation of the timestamp
 */
function convertMillisecondsToTimestamp(milliseconds: Number): string {
  // Convert the timestamp to a more readable format.
  const date = new Date(milliseconds.valueOf());
  return (
    date.getFullYear() +
    "-" +
    String(date.getMonth() + 1).padStart(2, "0") +
    "-" +
    String(date.getDate()).padStart(2, "0") +
    " " +
    String(date.getHours()).padStart(2, "0") +
    ":" +
    String(date.getMinutes()).padStart(2, "0") +
    ":" +
    String(date.getSeconds()).padStart(2, "0")
  );
}

/**
 * This is a helper function that takes the original post content from backend
 * and reformat it to support the display of bold, italy, link and icons.
 *
 * @param content           the original post content from backend
 * @returns                 a new post content string that is the post after reformat.
 */
function reformatPost(content: string): string {
  // Reformat the text.
  let formattedText = content.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>");
  formattedText = formattedText.replace(/\*(.*?)\*/g, "<em>$1</em>");
  formattedText = formattedText.replace(
    /\[([^\]]+)\]\((.*?)\)/g,
    '<a href="$2">$1</a>',
  );
  formattedText = formattedText.replace(
    /:smile:/g,
    '<iconify-icon icon="lucide:smile" ></iconify-icon>',
  );
  formattedText = formattedText.replace(
    /:frown:/g,
    '<iconify-icon icon="lucide:frown" ></iconify-icon>',
  );
  formattedText = formattedText.replace(
    /:like:/g,
    '<iconify-icon icon="mdi:like-outline" ></iconify-icon>',
  );
  formattedText = formattedText.replace(
    /:celebrate:/g,
    '<iconify-icon icon="mingcute:celebrate-line"></iconify-icon>',
  );
  return formattedText;
}
