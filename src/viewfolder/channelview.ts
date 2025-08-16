/**
 * This file handles the channel views of the Program. It is the place to
 * dynamically display the web channel components to users when we get the
 * data from database. And displays all other users requirements related to
 * channel.
 */

import { ChannelBarComponent } from "./components/channelBarComponent";

/**
 * This is the channel view, which is the place to
 * dynamically display the web channel components to users when we get the
 * data from database. And displays all other users requirements related to
 * channel.
 */
export class ChannelView {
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
    // Go the the channel component and create channels.
    const ChannelComponentElement = document.querySelector("channel-component");
    if (ChannelComponentElement instanceof ChannelBarComponent) {
      ChannelComponentElement.createChannelElements(
        currentWorkspaceName,
        channels,
      );
    }
  }

  /**
   * This function empty the channel bar.
   */
  emptyChannelElement(): void {
    // Go the the channel component and empty channel bar.
    const ChannelComponentElement = document.querySelector("channel-component");
    if (ChannelComponentElement instanceof ChannelBarComponent) {
      ChannelComponentElement.emptyChannelElement();
    }
  }
}
