/**
 * This file handles the display of navigation bar and the display of all
 * other user interaction result with the navigation bar.
 */

/**
 * This is the NavBarView, which handles the display of navigation bar and
 * the display of all other user interaction result with the navigation bar.
 */
export class NavBarView {
  /**
   * This function display the nav bar after login.
   *
   * @param userName        the login user name
   */
  displayNavBarElements(userName: string): void {
    // Hide the login dialog box after successfully log in.
    let loginBox = document.getElementById("loginDiv") as HTMLDivElement;
    loginBox.style.display = "none";

    // Create the navBar.
    const navBarElement = document.getElementById("navBar");
    if (!navBarElement) {
      console.error("NavBar element not found");
      return;
    }

    navBarElement.style.pointerEvents = "auto";

    // Clear any existing content
    navBarElement.innerHTML = "";

    // Create the left navigation section
    const navLeftSection = document.createElement("section");
    navLeftSection.className = "nav-left";

    // Add the Iconify icon for the owl
    const owlIcon = document.createElement("iconify-icon");
    owlIcon.setAttribute("icon", "fluent-emoji:owl");
    owlIcon.setAttribute("aria-label", "owl-image");
    navLeftSection.appendChild(owlIcon);

    // Create the header element
    const header = document.createElement("h1");
    header.textContent = "COMP 318 M3ssag1n8";
    navLeftSection.appendChild(header);

    // Append the left navigation to the navBar
    navBarElement.appendChild(navLeftSection);

    // Create the middle navigation section
    const navMiddleSection = document.createElement("section");
    navMiddleSection.id = "nav-middle";
    navMiddleSection.style.display = "none";

    // Create the paragraph for the displayed user
    const alertMessageBox = document.createElement("p");
    alertMessageBox.id = "alertBox";
    alertMessageBox.textContent = "this is a alert message";

    // Create the dismiss button
    const dismissBtn = document.createElement("button");
    dismissBtn.id = "dismissBtn";

    dismissBtn.textContent = "Got it";
    dismissBtn.addEventListener("click", (event) => {
      const dismissEvent = new CustomEvent("dismissEvent", {});
      document.dispatchEvent(dismissEvent);
    });

    navMiddleSection.appendChild(alertMessageBox);
    navMiddleSection.appendChild(dismissBtn);

    // Append the left navigation to the navBar
    navBarElement.appendChild(navMiddleSection);

    // Create the right navigation section
    const navRightSection = document.createElement("section");
    navRightSection.className = "nav-right";

    // Create the paragraph for the displayed user
    const displayedUserPara = document.createElement("p");
    displayedUserPara.id = "displayedUser";
    displayedUserPara.textContent = "User: ";

    // Create the span for the username
    const userNameSpan = document.createElement("span");
    userNameSpan.id = "loginUserName";
    userNameSpan.textContent = userName;

    // Append the username span to the paragraph
    displayedUserPara.appendChild(userNameSpan);

    // Append the paragraph to the navBar element
    navRightSection.appendChild(displayedUserPara);

    // Create the paragraph for the anonymous feature
    const anonymousPara = document.createElement("p");
    anonymousPara.id = "anonymousPara";
    anonymousPara.textContent = "Anonymous: ";

    // Create the button for anonymous
    const anonymousBtn: HTMLButtonElement = document.createElement("button");
    anonymousBtn.id = "anonymousBtn";
    anonymousBtn.setAttribute("aria-label", "anonymousBtn");
    const icon = document.createElement("iconify-icon");
    icon.id = "anonymousIcon";
    icon.setAttribute("icon", "humbleicons:switch-off");
    icon.setAttribute("aria-label", "toggle-anonymous");
    anonymousBtn.appendChild(icon);
    anonymousBtn.addEventListener("click", (event) => {
      const anonymousEvent = new CustomEvent("anonymousEvent", {
        detail: {},
      });
      document.dispatchEvent(anonymousEvent);
    });

    // Append the anonymous span to the paragraph
    anonymousPara.appendChild(anonymousBtn);

    // Append the paragraph to the navBar element
    navRightSection.appendChild(anonymousPara);

    // Create the logout button
    const logoutBtn = document.createElement("button");
    logoutBtn.className = "NavBarbtn";
    logoutBtn.id = "logoutBtn";
    logoutBtn.textContent = "Logout";
    logoutBtn.addEventListener("click", (event) => {
      const logoutEvent = new CustomEvent("logoutEvent", {});
      document.dispatchEvent(logoutEvent);
    });
    navRightSection.appendChild(logoutBtn);

    // Create the workspaces button
    const workSpacesBtn = document.createElement("button");
    workSpacesBtn.className = "NavBarbtn";
    workSpacesBtn.id = "workSpaces";
    workSpacesBtn.textContent = "WorkSpaces";
    workSpacesBtn.addEventListener("click", (event) => {
      const showWorkSpaceEvent = new CustomEvent("showWorkSpaceEvent", {});
      document.dispatchEvent(showWorkSpaceEvent);
    });
    navRightSection.appendChild(workSpacesBtn);

    // Append the right navigation to the navBar
    navBarElement.appendChild(navRightSection);
  }

  /**
   * This function hides the alert box when user dismiss it.
   */
  closeAlertBox(): void {
    const alertBox = document.getElementById("nav-middle");
    // Hide the alert box.
    if (alertBox) {
      alertBox.style.display = "none";
    } else {
      console.error("alert box not found");
      return;
    }
  }

  /**
   * This function handles the anonymous feature.
   */
  handleAnonymous(): void {
    const anonymousIcon = document.getElementById("anonymousIcon");
    const anonymousBtn = document.getElementById("anonymousBtn");
    // Handles the anonymous feature.
    if (anonymousIcon) {
      let iconValue = anonymousIcon.getAttribute("icon");
      if (iconValue == "mdi:toggle-switch") {
        anonymousIcon.setAttribute("icon", "humbleicons:switch-off");
        if (anonymousBtn) {
          anonymousBtn.style.backgroundColor = "#b81515";
        }
      } else {
        anonymousIcon.setAttribute("icon", "mdi:toggle-switch");
        if (anonymousBtn) {
          anonymousBtn.style.backgroundColor = "#4CAF50";
        }
      }
    } else {
      console.error("anonymousIcon not found");
      return;
    }
  }

  /**
   * This function show the alert box and display the alert to user.
   *
   * @param content       The alert content to show to user.
   */
  displayAlertBox(content: string): void {
    const alertBox = document.getElementById("nav-middle");
    const alertMsg = document.getElementById("alertBox");
    // Get the alert box and set the alert content.
    if (alertBox) {
      alertBox.style.display = "flex";
      if (alertMsg) {
        alertMsg.textContent = content;
      } else {
        console.error("alert message not found");
      }
    } else {
      console.error("alert box not found");
      return;
    }
  }

  // displayLoginAlertBox(msg: string): void {
  //   const alertMessageBox = document.createElement("p");
  //     alertMessageBox.id = "alertLoginBox";
  //     alertMessageBox.textContent = msg;
  //   const alertBox = document.getElementById("nav-middle");
  //   //const alertMsg = document.getElementById("alertLoginBox");
  //   // Get the alert box and set the alert content.
  //   if (alertBox) {
  //     alertBox.style.display = "flex";
  //     alertBox.appendChild(alertMessageBox)
  //   }
  // }
}
