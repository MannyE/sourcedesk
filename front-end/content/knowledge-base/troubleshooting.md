---
title: Troubleshooting
category: Troubleshooting
summary: Read the status light, and fix a camera that is offline, a blurry or dark image, infrared glare at night, gaps in recordings, and missing notifications.
updated: Dec 21, 2026
order: 12
---

# Troubleshooting

This guide helps you fix the most common problems with Lumen cameras and Lumen Command. Start with the camera's status light, then find the problem below. If these steps don't fix the problem, contact Lumen support with the camera's serial number. See **Support policy**.

## Status light

The status light on the front of every Lumen camera shows what the camera is doing.

| Status light | Meaning | What to do |
| --- | --- | --- |
| Solid white | Online and recording | Nothing. The camera is working normally. |
| Blinking white | Installing a firmware update | Wait. Do not unplug the camera. |
| Blinking blue | Ready to pair | Add the camera in Lumen Command. See **Adding cameras**. |
| Blinking amber | No internet connection | Check the network. See **Camera is offline** below. |
| Solid red | Hardware fault | Restart the camera. If the light stays red, contact support. |
| Off | No power, or the status light is turned off | Check power. The light can be turned off in **Camera settings → General**. |

## Camera is offline

A camera shows as offline in Lumen Command when it cannot reach Lumen Command for more than 2 minutes. An offline camera keeps recording to onboard storage if it still has power.

Work through these checks in order:

1. **Check the status light.** No light usually means no power. Blinking amber means the camera has power but no internet connection.
2. **Check power.** Confirm the PoE switch port is on and supplies 802.3af power. Try a different switch port or a known-good cable.
3. **Check the cable.** Ethernet cable runs must be 100 m or shorter. Damaged or outdoor cables without a cable gland often fail after rain.
4. **Check the network.** Confirm the camera gets an IP address from DHCP and can reach the internet on outbound TCP port 443.
5. **Check the firewall.** Allow `*.lumencloud.net` and `*.lumenvideo.net`, and make sure no proxy decrypts the camera's TLS traffic. See **Network requirements**.
6. **Restart the camera.** In Lumen Command, open **Camera settings → Advanced → Restart**, or unplug the cable for 10 seconds.

If the camera is a Lumen Mini M20 on Wi-Fi, check that the signal strength is -65 dBm or stronger and that the network does not use a captive portal.

> Tip: If every camera at a site goes offline at the same time, the problem is almost always the site's internet connection or firewall, not the cameras.

## Image is blurry

A blurry image is usually caused by dirt, condensation, or focus.

- Clean the camera dome or lens with a soft microfiber cloth and water. Do not use glass cleaner, which damages the dome coating.
- For the Bullet B60, run **Camera settings → Image → Autofocus** after changing the zoom.
- Check that video is playing in HD. Grids of 9 or more cameras play in standard quality until you select a tile.
- Condensation inside an outdoor camera means water got in. Check the cable gland and contact support for a replacement under warranty.

## Image is too dark or too bright

- If the image is dark at night, check that **Night mode** is set to **Auto** in **Camera settings → Image**.
- If a bright window or doorway makes people look like dark silhouettes, turn on **Wide dynamic range (WDR)** in **Camera settings → Image**.
- If headlights wash out a parking lot camera at night, lower the camera's exposure or aim it slightly downward.

## Glare at night

Infrared (IR) light from the camera can reflect back into the lens and create glare or a hazy image at night.

- Do not mount cameras behind windows or glass. IR light reflects off glass and washes out the image.
- Move the camera away from nearby walls, eaves, or ceilings that reflect IR light.
- Remove spider webs near the dome. Spider webs reflect IR light and also trigger false motion alerts.
- Lower IR strength in **Camera settings → Image → Infrared** if the scene is close to the camera.

## Gaps in recordings

A gap in the playback timeline means the camera was not recording during that time. Lumen Command labels the cause of most gaps on the timeline.

| Timeline label | Cause | Fix |
| --- | --- | --- |
| Firmware update | The camera restarted for an update, for about 90 seconds | None needed. Change the maintenance window if the timing is inconvenient. |
| Power loss | The camera lost power | Check the PoE switch and consider a backup power supply (UPS). |
| Motion recording | The camera records only when there is motion | Switch to continuous recording in **Camera settings → Recording**. |
| Retention | The video is older than the retention period and was deleted | Upgrade the license tier or save important video to incidents. |

An internet outage does not cause gaps in recordings, because cameras keep recording during an internet outage.

## Missing notifications

If you are not receiving alerts from Lumen Command:

1. Check that an alert rule includes the camera and that you are a recipient. See **Alerts and motion detection**.
2. Check that quiet hours are not active for the site.
3. On your phone, allow notifications for the Lumen Command mobile app.
4. Check your email spam folder for messages from alerts@lumencloud.net.
5. Confirm the camera was online at the time. Alerts are not sent while a camera is offline.

## Lumen Command is slow

If Lumen Command loads slowly or live video freezes:

- Check the site's upload bandwidth. Each person watching live video uses 0.5 to 2 Mbps per camera.
- Close live view grids you are not watching. Each tile uses bandwidth.
- Use a supported browser: the two most recent versions of Chrome, Edge, Firefox, or Safari.

## When to contact support

Contact Lumen support if:

- A camera's status light stays solid red after a restart.
- A camera is offline and the steps above did not fix it.
- There is water or condensation inside a camera.
- A camera says it is already claimed by another organization.

Include the camera's serial number, the site, and the time the problem started. See **Support policy**.
