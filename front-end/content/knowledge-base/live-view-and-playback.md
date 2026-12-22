---
title: Live view and playback
category: Using Lumen Command
summary: Watch live video in grids, review recordings on the timeline, find events with motion search, and use the Lumen Command web and mobile apps.
updated: Dec 21, 2026
order: 6
---

# Live view and playback

Lumen Command lets you watch live video from any Lumen camera and review recorded video from the camera's onboard storage. This article explains live view grids, the playback timeline, motion search, and the differences between the web and mobile apps.

## Watch live video

To watch live video, open **Cameras** in Lumen Command and select a camera. Live video starts within about two seconds.

- Live video plays in standard quality by default. Select **HD** in the player to switch to high quality.
- Live video from Lumen cameras has a delay of about one second.
- Each person watching live video uses 0.5 to 2 Mbps of the site's upload bandwidth. See **Network requirements**.

> Note: Live view requires the camera to be online. If a camera is offline, Lumen Command shows the last thumbnail and the time the camera went offline.

## Live view grids

A live view grid shows several cameras on one screen. Grids are useful for security desks and video walls.

1. Open **Live view** and select **New grid**.
2. Choose a layout: 2×2, 3×3, 4×4, or 1 large + 5 small.
3. Drag cameras from the camera list into the grid tiles.
4. Name the grid and select **Save**.

Saved grids are shared with everyone in your organization who has access to the cameras in the grid. A grid can show up to 16 cameras. To reduce bandwidth, cameras in a grid of 9 or more tiles play in standard quality until you select a tile.

### Rotate through cameras automatically

To cycle through more cameras than fit on one screen, turn on **Tour** in a grid. Tour shows each page of the grid for 10, 30, or 60 seconds before moving to the next page.

## Play back recorded video

To play back recorded video, open a camera and drag the timeline below the video, or select **Go to time** and enter a date and time.

- The timeline shows recorded video in gray and motion events in orange.
- Use the playback speed control to play video at 0.5×, 1×, 2×, 4×, 8×, or 16× speed.
- Press the left and right arrow keys to step backward or forward one frame while video is paused.
- Playback timestamps use the site's time zone, which is set by the site address.

Recorded video is available for the retention period set by your license tier. See **Recording and storage**.

### Scrub quickly through hours of video

When you drag the timeline quickly, Lumen Command shows thumbnails taken every 10 seconds so you can find the right moment without loading full video. Release the timeline to start playback at that point.

## Find events with motion search

Motion search finds every moment when something moved in a specific part of the image. Motion search is the fastest way to answer questions such as "When did this package disappear?"

1. Open a camera and select **Motion search**.
2. Draw a box over the area you want to search, such as a desk or a doorway.
3. Choose a time range of up to 7 days.
4. Lumen Command shows a heatmap on the timeline and a list of thumbnails for each motion event in that area.

On Plus and Enterprise licenses, you can filter motion search results to show only people or only vehicles.

## Web and mobile apps

Lumen Command is available on the web at command.lumencloud.net and as a mobile app for iOS and Android.

| Feature | Web | Mobile |
| --- | --- | --- |
| Live view and playback | Yes | Yes |
| Live view grids | Create, edit, and view | View only |
| Motion search | Yes | Yes |
| Export video clips | Yes | Yes |
| Add cameras with QR code | No | Yes |
| Push notifications | No (email only) | Yes |
| Manage users and sites | Yes | No |

The Lumen Command mobile app requires iOS 16 or later, or Android 12 or later. The web app supports the two most recent versions of Chrome, Edge, Firefox, and Safari.

## Frequently asked questions

### Why is live video blurry for the first few seconds?

Lumen Command starts live video in standard quality and switches to high quality once it measures your connection speed. On slow connections, video stays in standard quality to avoid freezing.

### Can several people watch the same camera at the same time?

Yes. Any number of people can watch the same camera. Each viewer uses 0.5 to 2 Mbps of the site's upload bandwidth.

### Can I watch video while the camera is offline?

No. Lumen cameras store video on the camera, so recorded video is only available when the camera is online. Video recorded during an internet outage becomes available as soon as the camera reconnects. With Cloud Backup on an Enterprise license, backed-up video stays available even while the camera is offline.
