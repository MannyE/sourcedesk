---
title: Recording and storage
category: Using Lumen Command
summary: How long video is stored, how onboard storage and Cloud Backup work, continuous versus motion recording, and how to estimate storage needs.
updated: Dec 21, 2026
order: 7
---

# Recording and storage

Lumen cameras record video to their own onboard storage, and Lumen Command streams it on demand. This article explains where recordings live, the retention period for each license tier, the recording modes, and how Cloud Backup works.

## Where video is stored

Video records to the camera first, and Lumen Command streams it on demand. Each Lumen camera has its own onboard storage:

| Model | Onboard storage |
| --- | --- |
| Dome D40 | 256 GB |
| Bullet B60 | 512 GB |
| Fisheye F12 | 512 GB |
| Mini M20 | 128 GB |

Onboard video is encrypted with AES-256. If someone removes a camera from the wall, the video on it cannot be read without your organization's keys.

Optional Cloud Backup keeps a copy in the cloud for the same retention period. Cloud Backup is included with Enterprise licenses.

## How long video is stored

How long video is stored depends on your license tier. The retention period is the number of days Lumen keeps recorded video before deleting the oldest video automatically.

| License tier | Retention period |
| --- | --- |
| Standard | 30 days |
| Standard with Extended Retention add-on | 60 days |
| Plus | 90 days |
| Enterprise | 365 days, with Cloud Backup included |

Retention options are 30, 60, 90, or 365 days, set by the license tier. Video older than the retention period is deleted automatically and cannot be recovered.

> Note: To keep video longer than the retention period, export the clip or save it to an incident before it expires. Saved incidents are kept for 2 years. See **Exporting and sharing video**.

### When onboard storage is smaller than the retention period

A camera's onboard storage may not hold the full retention period, especially on the Mini M20 with continuous recording or on busy scenes. When this happens, Lumen Command keeps the newest video, deletes the oldest video first, and shows a **Storage below retention** warning on the camera.

To fix a storage warning, switch the camera to motion recording, lower the recording resolution, or turn on Cloud Backup.

## Recording modes

Lumen cameras support two recording modes. Set the recording mode in **Camera settings → Recording**.

- **Continuous recording** records all the time. Continuous recording is the default and makes sure nothing is missed between motion events.
- **Motion recording** records only when the camera detects motion, plus 10 seconds before and after each event. Motion recording uses much less storage, which lets a camera hold video for longer.

You can also set a schedule, for example continuous recording during business hours and motion recording overnight.

## Estimate storage needs

The table below shows typical storage use per day at full resolution with continuous recording. Busy scenes use more storage than quiet ones.

| Model | Storage per day (quiet scene) | Storage per day (busy scene) |
| --- | --- | --- |
| Dome D40 | 3 GB | 5 GB |
| Bullet B60 | 4 GB | 7 GB |
| Fisheye F12 | 8 GB | 12 GB |
| Mini M20 | 3 GB | 5 GB |

To estimate how many days a camera can hold, divide the onboard storage by the storage per day. For example, a Dome D40 with 256 GB in a quiet scene holds about 85 days of continuous recording.

## Cloud Backup

Cloud Backup keeps a copy of a camera's video in Lumen's cloud for the same retention period as the license. Cloud Backup protects video if a camera is stolen, damaged, or offline.

- Cloud Backup is included with Enterprise licenses.
- Cloud Backup uploads 1 to 4 Mbps per camera, depending on model and motion.
- You can limit Cloud Backup to motion events only, or to scheduled hours, in **Camera settings → Cloud Backup**.
- Cloud Backup video is stored in the region chosen for your organization. See **Privacy and security**.

## Frequently asked questions

### Can I recover video after it has been deleted?

No. When video passes the retention period, or when a camera is removed from your organization, the video is permanently deleted and cannot be recovered by you or by Lumen support.

### Does changing the recording resolution affect old video?

No. Changes to resolution and recording mode apply only to new video. Existing recordings keep their original quality.

### Does Lumen record when there is no internet connection?

Yes. Cameras keep recording during an internet outage, because video records to onboard storage. Video recorded during the outage is available in Lumen Command when the camera reconnects.
