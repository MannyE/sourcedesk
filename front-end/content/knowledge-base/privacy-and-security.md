---
title: Privacy and security
category: Policies
summary: How Lumen encrypts video, where data is stored, privacy masking zones, audit logs, data deletion, and guidance on recording signage.
updated: Dec 21, 2026
order: 15
---

# Privacy and security

Lumen is designed so that only the people you authorize can see your video. This article explains how Lumen protects video, where data is stored, how to hide sensitive areas with privacy masks, how data is deleted, and what to consider about recording signage.

## Encryption

Lumen encrypts video both in transit and at rest.

- **In transit**: all traffic between Lumen cameras, Lumen Command, and your browser or phone is encrypted with TLS 1.3.
- **At rest on the camera**: video on each camera's onboard storage is encrypted with AES-256. Removing a camera from the wall does not give access to its video.
- **At rest in the cloud**: Cloud Backup video, thumbnails, and exported clips are encrypted with AES-256.

Lumen cameras verify the Lumen Command certificate before connecting, and only install firmware that is signed by Lumen.

## Where data is stored

Each Lumen organization chooses a data region when it is created. Cloud Backup video, thumbnails, exports, incidents, and audit logs are stored only in that region.

| Region | Data centers |
| --- | --- |
| United States | Virginia and Oregon |
| European Union | Frankfurt and Dublin |
| United Kingdom | London |
| Australia | Sydney |

The data region cannot be changed after the organization is created. Video that is not backed up stays on the camera's onboard storage, at your site.

## Who at Lumen can see your video

Lumen employees cannot view your video by default. If you need help with a camera, an Organization admin can grant Lumen support temporary access.

1. Open **Settings → Security → Support access**.
2. Choose the cameras or sites and a duration of up to 7 days.
3. Select **Grant access**.

Every action taken by Lumen support is recorded in your audit trail. You can revoke support access at any time.

## Privacy masks

A privacy mask blacks out part of the image, such as a neighbor's window, a keypad, or a changing area. Privacy masks are applied on the camera before video is recorded, so the hidden area is never stored or visible in playback, exports, or share links.

1. Open **Camera settings → Privacy**.
2. Select **Add privacy mask** and draw a box over the area to hide.
3. Add up to 8 privacy masks per camera.
4. Select **Save**.

Only Organization admins and Site managers can add or remove privacy masks. Changes to privacy masks are recorded in the audit trail.

## Audit logs

The audit trail records who watched, exported, or shared video, and every change to users, cameras, and settings. Audit trail entries are kept for 2 years and can be downloaded as a CSV file by Organization admins from **Settings → Audit trail**. See **Exporting and sharing video**.

## Data deletion

Lumen deletes data automatically and on request.

- Recorded video is deleted automatically when it passes the retention period for your license tier: 30, 60, 90, or 365 days.
- Video on a camera's onboard storage is erased when the camera is removed from your organization.
- Saved incidents and audit trail entries are kept for 2 years, then deleted.
- When an organization closes, Lumen deletes all of its data within 30 days.

Deleted video cannot be recovered by you or by Lumen support.

To request a copy or deletion of personal data, such as footage of a specific person, contact Lumen support. Lumen responds to personal data requests within 30 days.

## Recording signage and local laws

Many countries, states, and cities require signs that tell people they are being recorded. Requirements differ by location, so check the rules that apply to each site.

- Place signs at every entrance to an area covered by cameras.
- Do not place cameras where people expect privacy, such as restrooms and changing rooms.
- Use privacy masks for areas outside your property, such as a neighbor's windows.
- Lumen cameras do not record audio, which avoids the stricter consent rules that apply to audio recording.

Lumen provides printable recording signs in Lumen Command under **Help → Signage**. Lumen does not provide legal advice; talk to your legal team about the requirements for your sites.

## Frequently asked questions

### Does Lumen use my video to train AI models?

No. Lumen does not use customer video to train AI models. People and vehicle detection runs on the camera, and the detection models are trained only on licensed data sets.

### Is Lumen certified for security standards?

Yes. Lumen holds SOC 2 Type II and ISO 27001 certifications. Organization admins can download the latest reports from **Settings → Security → Compliance**.

### Can law enforcement request my video from Lumen?

Lumen only discloses customer data when legally required, and notifies the organization first unless the law prohibits it. Most requests are handled by the organization itself, using incidents and share links.
