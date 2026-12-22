---
title: Exporting and sharing video
category: Using Lumen Command
summary: Export video clips as MP4 files, share time-limited links with people outside your organization, save incidents, and review the audit trail.
updated: Dec 21, 2026
order: 9
---

# Exporting and sharing video

Lumen Command lets you export recorded video as MP4 files, share video with people outside your organization through time-limited links, and save important video to incidents so it is kept after the retention period ends. Every export and share is recorded in the audit trail.

## Who can export and share video

| Role | Export clips | Create share links | Save incidents |
| --- | --- | --- | --- |
| Organization admin | Yes | Yes | Yes |
| Site manager | Yes | Yes | Yes |
| Operator | Yes | No | Yes |
| Viewer | No | No | No |

Organization admins can turn off exporting or share links for the whole organization in **Settings → Security**.

## Export a video clip

To export a video clip, open a camera, choose the start and end time, and download the clip as an MP4 file.

1. Open the camera and go to the moment you want to export.
2. Select **Export**.
3. Drag the handles on the timeline to set the start and end time. A clip can be up to 4 hours long.
4. Choose a quality: **Original** or **Compressed**. Compressed clips are about one third the size.
5. Select **Export clip**. Lumen Command prepares the file and sends you a notification when it is ready to download.

Exported clips include a timestamp, the camera name, and the site name burned into the video. Exported clips stay available to download from **Exports** for 7 days.

> Note: The camera must be online while the clip is being prepared, unless the video is stored in Cloud Backup on an Enterprise license.

### Export from several cameras at once

To export the same time period from several cameras, select **Export → Multiple cameras**, choose up to 10 cameras, and set the time range. Lumen Command creates one MP4 file per camera and bundles them in a single ZIP file.

## Share a link

A share link lets someone outside your organization watch a clip or a live camera in their browser without a Lumen Command account.

1. Open the camera or clip and select **Share**.
2. Choose what to share: a recorded clip or live video.
3. Set the link expiration: 1 hour, 24 hours, 7 days, or 30 days. Links to live video expire after 24 hours at most.
4. Optionally, require a passcode. Lumen Command creates a 6-digit passcode to send separately.
5. Select **Create link** and copy it.

People who open a share link can watch the video but cannot download it, see other cameras, or change settings. You can revoke a share link at any time from **Sharing → Active links**.

## Save video to an incident

An incident collects clips, notes, and snapshots about one event, such as a theft or an accident. Video saved to an incident is kept for 2 years, even after the camera's retention period ends.

1. Open a camera and select **Save to incident**.
2. Create a new incident or add to an existing one.
3. Add a title, notes, and the people involved.
4. Add clips from other cameras if needed.

Incidents can be shared with law enforcement or insurers with a share link, or exported as a ZIP file with all clips and notes.

## Audit trail

Lumen Command records every action that involves video in the audit trail, including who watched, exported, or shared which video, and when.

| Event | What is recorded |
| --- | --- |
| Live view or playback | User, camera, start and end time |
| Clip export | User, camera, time range, download time |
| Share link created or revoked | User, link expiration, passcode on or off |
| Share link opened | Date, time, and IP address of the viewer |
| Incident created or changed | User and what changed |

Organization admins can view and download the audit trail from **Settings → Audit trail**. Audit trail entries are kept for 2 years.

## Frequently asked questions

### Can I export video that has passed the retention period?

No. Video older than the retention period is deleted automatically. Save important video to an incident or export it before the retention period ends.

### Can I add a watermark to exported video?

Exported clips always include the timestamp, camera name, and site name. Organization admins can also add the organization name as a watermark in **Settings → Security → Export watermark**.

### Can someone forward a share link?

Yes. Anyone with the link can open it until it expires. To limit access, require a passcode and use a short expiration.
