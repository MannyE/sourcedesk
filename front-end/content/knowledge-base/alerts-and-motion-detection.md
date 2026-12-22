---
title: Alerts and motion detection
category: Using Lumen Command
summary: Set motion zones and sensitivity, use people and vehicle detection on Plus and Enterprise, choose notification channels, and set quiet hours.
updated: Dec 21, 2026
order: 8
---

# Alerts and motion detection

Lumen cameras detect motion on the camera itself and send alerts through Lumen Command. This article explains how to choose where cameras look for motion, how to reduce false alerts, and how to control who gets notified and when.

## How motion detection works

Each Lumen camera analyzes its own video to detect motion. When motion happens inside an active motion zone, the camera marks a motion event on the timeline and, if an alert rule matches, Lumen Command sends a notification.

- Motion events appear in orange on the playback timeline for every license tier.
- People and vehicle detection is available on Plus and Enterprise licenses.
- Motion detection keeps working during an internet outage, but alerts are not sent until the camera reconnects, and alerts from the outage are not sent later.

## Set motion zones

A motion zone is the part of the image where the camera looks for motion. By default, the whole image is one motion zone.

1. Open **Camera settings → Motion**.
2. Select **Edit zones**.
3. Draw up to 8 zones on the image. Each zone can have its own sensitivity.
4. Mark areas to ignore, such as trees, flags, or busy roads, with **Exclude area**.
5. Select **Save**.

> Tip: Exclude areas with constant movement, such as moving traffic or swaying branches. Excluding them removes most false alerts.

## Adjust sensitivity

Sensitivity controls how much movement a camera needs to see before it records a motion event. Set sensitivity from 1 (least sensitive) to 10 (most sensitive) for each motion zone. The default sensitivity is 6.

| Situation | Recommended sensitivity |
| --- | --- |
| Indoor room with steady lighting | 6 to 8 |
| Outdoor area with trees or shadows | 3 to 5 |
| Long-range Bullet B60 view of a perimeter | 7 to 9 |
| Area with frequent rain or snow | 3 to 4 |

## People and vehicle detection

On Plus and Enterprise licenses, Lumen cameras classify motion as a person, a vehicle, or other motion. People and vehicle detection lets you send alerts only when it matters, for example a person in a parking lot after hours.

- Detection runs on the camera. No video is sent to the cloud for analysis.
- Each detection is labeled on the timeline with a person or vehicle icon.
- Motion search results can be filtered to show only people or only vehicles.

People and vehicle detection does not identify who a person is. Lumen does not offer face recognition or license plate recognition.

## Create an alert rule

An alert rule decides which motion events send a notification, and who receives it.

1. Open **Alerts** and select **New rule**.
2. Choose the cameras or sites the rule applies to.
3. Choose the trigger: any motion, people only, or vehicles only. People and vehicle triggers require a Plus or Enterprise license.
4. Choose the recipients and notification channels.
5. Optionally, set a schedule so the rule only runs at certain times.
6. Select **Save rule**.

## Notification channels

Lumen Command can send alerts through these channels:

| Channel | Details |
| --- | --- |
| Push notification | Sent to the Lumen Command mobile app, with a snapshot of the event |
| Email | Sent with a snapshot and a link to the video |
| SMS text message | Sent to verified phone numbers; limited to 100 messages per organization per day |
| Webhook | Sends a JSON message to a URL you choose, for use with chat or paging tools |

To avoid duplicate alerts, Lumen Command groups motion events from the same camera that happen within 60 seconds into a single notification.

## Quiet hours

Quiet hours stop alerts during times when activity is expected, for example business hours at a busy store. Cameras keep recording and marking motion events during quiet hours.

1. Open **Alerts → Quiet hours**.
2. Choose the sites or cameras.
3. Set the days and times. Quiet hours use the site's time zone.
4. Select **Save**.

## Frequently asked questions

### Why am I getting too many motion alerts?

Too many motion alerts usually come from trees, shadows, headlights, or rain. Exclude those areas from the motion zone, lower the zone's sensitivity, or change the alert rule to people only on a Plus or Enterprise license.

### Why didn't I get an alert?

Check that the alert rule includes the camera, that quiet hours are not active, and that notifications are turned on for Lumen Command in your phone's settings. Alerts are also not sent while a camera is offline. See **Troubleshooting**.

### Can I get alerts when a camera goes offline?

Yes. Create an alert rule with the trigger **Camera offline**. Lumen Command sends the alert when a camera has been offline for 5 minutes.
