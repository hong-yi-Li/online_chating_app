/**
 * This file is the web component for WorkSpace. It displays all the elements
 * in the WorkSpace bar and add their corresponding event listener.
 */

/**
 * This is the web component for WorkSpace. It displays all the elements
 * in the WorkSpace bar and add their corresponding event listener.
 */
export class WorkSpaceBarComponent extends HTMLElement {
  /**
   * This is the constructor for WorkSpaceBarComponent.
   */
  constructor() {
    super();
  }

  /**
   * This function creates the workspace bar that includes all the workspaces
   * and all the web parts that related to workspaces.
   *
   * @param workSpaces       An array that contains all the workspace names
   */
  createWorkSpaceElements(workSpaces: string[]): void {
    // Display the workspace bar.
    this.style.display = "block";
    // Empty the workspace bar.
    this.innerHTML = "";

    // Button to refresh.
    const refreshButton: HTMLButtonElement = document.createElement("button");
    refreshButton.id = "refreshWorkSpace";
    refreshButton.setAttribute("aria-label", "refreshWorkSpace");
    const icon = document.createElement("iconify-icon");
    icon.setAttribute("icon", "material-symbols:refresh");
    icon.setAttribute("aria-label", "refresh-workspaces");
    refreshButton.appendChild(icon);
    refreshButton.addEventListener("click", (event) => {
      const refreshWorkSpaceEvent = new CustomEvent("refreshWorkSpaceEvent", {
        detail: {},
      });
      document.dispatchEvent(refreshWorkSpaceEvent);
    });

    const workSpaceTitle = document.createElement("p");
    workSpaceTitle.textContent = `WorkSpaces:`;
    workSpaceTitle.appendChild(refreshButton);
    this.appendChild(workSpaceTitle);
    // Iterate over the array of strings
    workSpaces.forEach((workSpaceName) => {
      // Create a new paragraph element
      const p: HTMLParagraphElement = document.createElement("p");

      // Create the workspace button
      const workSpaceButton: HTMLButtonElement =
        document.createElement("button");
      workSpaceButton.className = "WorkSpaceNameButton";
      workSpaceButton.textContent = workSpaceName;
      workSpaceButton.addEventListener("click", (event) => {
        const displayChannelEvent = new CustomEvent("displayChannelEvent", {
          detail: { workSpaceName: workSpaceName },
        });
        document.dispatchEvent(displayChannelEvent);
      });
      p.appendChild(workSpaceButton);

      // Create the delete button
      const deleteButton: HTMLButtonElement = document.createElement("button");
      // deleteButton.textContent = "delete";
      deleteButton.className = "WorkSpaceDeleteButton";
      deleteButton.setAttribute("aria-label", "WorkSpaceDeleteButton");
      const icon = document.createElement("iconify-icon");
      icon.setAttribute("icon", "fluent:delete-16-filled");
      icon.setAttribute("aria-label", "delete-workspace");
      deleteButton.appendChild(icon);
      deleteButton.addEventListener("click", (event) => {
        const deleteWorkSpaceEvent = new CustomEvent("deleteWorkSpaceEvent", {
          detail: { workSpaceName: workSpaceName },
        });
        document.dispatchEvent(deleteWorkSpaceEvent);
      });

      p.appendChild(deleteButton);

      // Append the paragraph to the WorkSpacesBar div
      this.appendChild(p);
    });
    // Create the paragraph element
    const p: HTMLParagraphElement = document.createElement("p");
    // p.textContent = "Create WorkSpace: ";

    // Create the input element
    const input: HTMLInputElement = document.createElement("input");
    input.type = "text";
    input.id = "newWorkSpace";
    input.setAttribute("aria-label", "workspaceInput");
    input.addEventListener("keydown", (event: KeyboardEvent) => {
      // Check for Shift+Enter
      if (event.key === "Enter") {
        const createWorkSpaceEvent = new CustomEvent("createWorkSpaceEvent", {
          detail: {},
        });
        document.dispatchEvent(createWorkSpaceEvent);
      }
    });
    input.placeholder = "Create WorkSpace:";
    p.appendChild(input);

    // Create the add workspace button
    const addButton: HTMLButtonElement = document.createElement("button");
    addButton.id = "addWorkSpace";
    addButton.setAttribute("aria-label", "addWorkSpace");
    addButton.textContent = "+";
    addButton.addEventListener("click", (event) => {
      const createWorkSpaceEvent = new CustomEvent("createWorkSpaceEvent", {
        detail: {},
      });
      document.dispatchEvent(createWorkSpaceEvent);
    });
    p.appendChild(addButton);

    // Append the paragraph to the WorkSpacesBar div
    this.appendChild(p);
  }

  /**
   * This function empty the workspace bar.
   */
  emptyWorkSpaceElement(): void {
    // Empty the workspace bar.
    this.innerHTML = "";
  }
}

// Define the new workspace component.
customElements.define("workspace-component", WorkSpaceBarComponent);
