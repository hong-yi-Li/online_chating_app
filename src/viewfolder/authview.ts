/**
 * This file handles the login and logout views of the Program. It is the
 * place to dynamically display the login page and show the main page after
 * login and display the login page after logout.
 */

/**
 * This is the AuthView class. It is the place to dynamically display
 * the login page and show the main page after login and display the login
 * page after logout.
 */
export class AuthView {
  /**
   * This is function display the login bar when the page get loaded.
   */
  displayLoginBar(): void {
    const loginDiv = document.getElementById("loginDiv");

    if (!loginDiv) {
      // Return an error if we didn't find the login bar.
      console.error("LoginDiv element not found");
      return;
    } else {
      loginDiv.innerHTML = "";
    }

    // Create the login message.
    const loginMsg = document.createElement("h2");
    loginMsg.id = "loginMsg";
    loginMsg.textContent =
      "Welcome to the M3ssag1n8, Please enter your user name to log in:";
    loginDiv.appendChild(loginMsg);

    // Create the user name box container.
    const userNameBox = document.createElement("p");
    userNameBox.id = "userNameBox";

    // Create the user name label.
    const userNameLabel = document.createElement("span");
    userNameLabel.textContent = "User Name:";
    userNameBox.appendChild(userNameLabel);

    // Create the user name input.
    const userNameInput = document.createElement("input");
    userNameInput.type = "text";
    userNameInput.id = "userName";
    userNameInput.setAttribute("aria-label", "usernameInput");
    userNameInput.addEventListener("keydown", (event: KeyboardEvent) => {
      // Check for Shift+Enter
      if (event.key === "Enter") {
        const loginEvent = new CustomEvent("loginEvent", {});
        document.dispatchEvent(loginEvent);
      }
    });
    userNameBox.appendChild(userNameInput);

    loginDiv.appendChild(userNameBox);

    // Create the login button container.
    const loginBtn = document.createElement("p");
    loginBtn.id = "loginBtn";

    // Create the login button.
    const loginButton = document.createElement("button");
    loginButton.textContent = "Login";
    loginButton.addEventListener("click", (event) => {
      const loginEvent = new CustomEvent("loginEvent", {});
      document.dispatchEvent(loginEvent);
    });

    loginBtn.appendChild(loginButton);
    loginDiv.appendChild(loginBtn);
  }

  /**
   * This is function display the result of logout.
   */
  displayLogout(): void {
    // Display the login dialog box after successfully log out.
    let loginBox = document.getElementById("loginDiv") as HTMLDivElement;
    loginBox.style.display = "flex";

    const navBarElement = document.getElementById("navBar");
    if (!navBarElement) {
      console.error("NavBar element not found");
      return;
    }

    navBarElement.style.pointerEvents = "none";
  }
}
