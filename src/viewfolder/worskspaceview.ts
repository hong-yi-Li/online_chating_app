/**
 * This file handles the workspace views of the Program. It is the place to
 * dynamically display the web workspace components to users when we get the
 * data from database. And displays all other users requirements related to
 * workspace.
 */

import { WorkSpaceBarComponent } from "./components/workspaceBarComponent";

/**
 * This is the workspace views, which is the place to
 * dynamically display the web workspace components to users when we get the
 * data from database. And displays all other users requirements related to
 * workspace.
 */
export class WorkSpaceView {
  /**
   * This function creates the workspace bar that includes all the workspaces
   * and all the web parts that related to workspaces.
   *
   * @param workSpaces       An array that contains all the workspace name
   */
  createWorkSpaceElements(workSpaces: string[]): void {
    // Go the the workspace component and create workspaces.
    const workspaceComponentElement = document.querySelector(
      "workspace-component",
    );
    if (workspaceComponentElement instanceof WorkSpaceBarComponent) {
      workspaceComponentElement.createWorkSpaceElements(workSpaces);
    }
  }

  /**
   * This function adjust the display of workspace bar, show it to the
   * users or hide it from users based on different user operations.
   */
  displayWorkSpace(): void {
    // Get the workspace bar and decide if to display or hide.
    const workSpacesBar: HTMLElement | null =
      document.getElementById("WorkSpacesBar");
    if (workSpacesBar) {
      if (workSpacesBar.style.display == "block") {
        workSpacesBar.style.display = "none";
      } else {
        workSpacesBar.style.display = "block";
      }
    } else {
      console.error("WorkSpacesBar element not found");
    }
  }

  /**
   * This function empty the workspace bar.
   */
  emptyWorkSpaceElement(): void {
    // Go the the channel component and empty workspace bar.
    const WorkSpaceComponentElement = document.querySelector(
      "workspace-component",
    );
    if (WorkSpaceComponentElement instanceof WorkSpaceBarComponent) {
      WorkSpaceComponentElement.emptyWorkSpaceElement();
    }
  }
}
