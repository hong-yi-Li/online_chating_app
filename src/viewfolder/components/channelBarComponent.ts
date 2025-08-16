/**
 * This file is the web component for Channel. It displays all the elements
 * in the channel bar and add their corresponding event listener.
 */

/**
 * This is the web component for Channel. It displays all the elements
 * in the channel bar and add their corresponding event listener.
 */
export class ChannelBarComponent extends HTMLElement {
  /**
   * This is the constructor for ChannelBarComponent.
   */
  constructor() {
    super();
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
    this.innerHTML = "";

    // Create the refresh button.
    const refreshButton: HTMLButtonElement = document.createElement("button");
    refreshButton.id = "refreshChannel";
    refreshButton.setAttribute("aria-label", "refreshChannel");
    const icon = document.createElement("iconify-icon");
    icon.setAttribute("icon", "material-symbols:refresh");
    icon.setAttribute("aria-label", "refresh-channels");
    refreshButton.appendChild(icon);
    refreshButton.addEventListener("click", (event) => {
      const refreshChannelEvent = new CustomEvent("refreshChannelEvent", {
        detail: { workSpaceName: currentWorkspaceName },
      });
      document.dispatchEvent(refreshChannelEvent);
    });

    // Create the current workspace name span and set its text
    const wsTitle = document.createElement("p");
    wsTitle.textContent = `Current Workspace: `;

    // Create the current workspace name span and set its text
    const curWorkSpaceNameSpan = document.createElement("span");
    curWorkSpaceNameSpan.id = "curWorkSpaceName";
    curWorkSpaceNameSpan.textContent = `${currentWorkspaceName}`;
    wsTitle.appendChild(curWorkSpaceNameSpan);

    wsTitle.appendChild(refreshButton);
    this.appendChild(wsTitle);

    const channelTitle = document.createElement("p");
    channelTitle.textContent = `Existing Channels:`;
    this.appendChild(channelTitle);

    channels.forEach((channelName) => {
      // Create a new paragraph element
      const p: HTMLParagraphElement = document.createElement("p");

      // Create the workspace button
      const channelButton: HTMLButtonElement = document.createElement("button");
      channelButton.textContent = channelName;
      channelButton.className = "ChannelNameButton";
      channelButton.addEventListener("click", (event) => {
        const displayPostEvent = new CustomEvent("displayPostEvent", {
          detail: {
            workSpaceName: currentWorkspaceName,
            channelName: channelName,
          },
        });
        document.dispatchEvent(displayPostEvent);
      });
      p.appendChild(channelButton);

      // Create the delete button
      const deleteButton: HTMLButtonElement = document.createElement("button");
      deleteButton.className = "ChannelDeleteButton";
      deleteButton.setAttribute("aria-label", "ChannelDeleteButton");
      const icon = document.createElement("iconify-icon");
      icon.setAttribute("icon", "fluent:delete-16-filled");
      icon.setAttribute("aria-label", "delete-channel");
      deleteButton.appendChild(icon);
      deleteButton.addEventListener("click", (event) => {
        const deleteChannelEvent = new CustomEvent("deleteChannelEvent", {
          detail: {
            workSpaceName: currentWorkspaceName,
            channelName: channelName,
          },
        });
        document.dispatchEvent(deleteChannelEvent);
      });
      p.appendChild(deleteButton);

      // Append the paragraph to the WorkSpacesBar
      this.appendChild(p);
    });

    // Create the components for creating a new channel
    const createChannelParagraph = document.createElement("p");
    const newChannelInput = document.createElement("input");
    newChannelInput.type = "text";
    newChannelInput.id = "newChannel";
    newChannelInput.setAttribute("aria-label", "channelInput");
    newChannelInput.addEventListener("keydown", (event: KeyboardEvent) => {
      // Check for Shift+Enter
      if (event.key === "Enter") {
        const createChannelEvent = new CustomEvent("createChannelEvent", {
          detail: {
            workSpaceName: currentWorkspaceName,
          },
        });
        document.dispatchEvent(createChannelEvent);
      }
    });
    newChannelInput.placeholder = "Create Channel:";
    const addChannelButton = document.createElement("button");
    addChannelButton.id = "addChannel";
    addChannelButton.setAttribute("aria-label", "addChannel");
    addChannelButton.textContent = "+";
    // Add the event listener for the button.
    addChannelButton.addEventListener("click", (event) => {
      const createChannelEvent = new CustomEvent("createChannelEvent", {
        detail: {
          workSpaceName: currentWorkspaceName,
        },
      });
      document.dispatchEvent(createChannelEvent);
    });

    // Append the input and button to the paragraph
    createChannelParagraph.appendChild(newChannelInput);
    createChannelParagraph.appendChild(addChannelButton);

    // Append the create channel paragraph to the ChannelBar
    this.appendChild(createChannelParagraph);
  }

  /**
   * This function empty the channel bar.
   */
  emptyChannelElement(): void {
    // Empty the channel bar.
    this.innerHTML = "";
  }
}

// Define the new web component.
customElements.define("channel-component", ChannelBarComponent);
