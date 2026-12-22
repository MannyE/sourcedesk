---
title: Adding cameras
category: Setup
summary: Pair a Lumen camera with Lumen Command by serial number or QR code, name it, assign it to a site, and complete the first-boot firmware update.
updated: Dec 21, 2026
order: 4
---

# Adding cameras

Adding a camera connects a Lumen camera to your organization in Lumen Command so it can record, send alerts, and be viewed by your team. You can add a camera by scanning its QR code with the Lumen Command mobile app, or by typing its serial number in Lumen Command on the web.

## Before you add a camera

Make sure you have the following before you add a camera to Lumen Command:

- An Organization admin or Site manager role in Lumen Command. Operators and Viewers cannot add cameras.
- An unassigned license for the camera. Each camera needs one license. See **Licensing and billing**.
- A site to place the camera in. See **Getting started with Lumen**.
- A network connection that allows outbound TCP port 443. See **Network requirements**.

## Add a camera with the QR code

To add a camera with the QR code, use the Lumen Command mobile app.

1. Connect the camera to power and the network. The status light blinks blue when the camera is ready to pair.
2. Open the Lumen Command mobile app and tap **Cameras → Add camera**.
3. Scan the QR code on the camera label or on the box.
4. Choose a site for the camera.
5. Enter a camera name and tap **Add**.

## Add a camera with the serial number

To add a camera with the serial number, use Lumen Command on the web.

1. Connect the camera to power and the network.
2. In Lumen Command, open **Cameras** and select **Add camera**.
3. Enter the 12-character serial number from the camera label, for example `LD40-7K2M-91QX`. Serial numbers are not case-sensitive.
4. Choose a site and enter a camera name.
5. Select **Add camera**.

To add many cameras at once, select **Add camera → Add in bulk** and paste up to 200 serial numbers, one per line. Lumen Command assigns all of them to the site you choose.

## Name cameras clearly

Good camera names make it faster to find video during an incident. Lumen recommends this format: location, then area, then direction.

| Good name | Why it works |
| --- | --- |
| HQ - Lobby - Front door | Building, area, and what the camera faces |
| Warehouse - Dock 3 - East | Easy to find in search by dock number |
| Store 12 - Register 2 | Clear for staff who don't know the building |

Avoid names like "Camera 1" or names based on the serial number. You can rename a camera at any time in **Camera settings → General**.

## First-boot firmware update

A new Lumen camera checks for firmware updates the first time it connects to Lumen Command. If a newer version is available, the camera installs it before it starts recording.

- The first-boot firmware update can take up to 10 minutes.
- The status light blinks white during the update. Do not unplug the camera while the light blinks white.
- After the update, the camera restarts and the status light turns solid white.

After the first boot, firmware updates install automatically during your site's maintenance window. See **Firmware and updates**.

## Status lights while adding a camera

| Status light | Meaning |
| --- | --- |
| Solid white | Online and recording |
| Blinking white | Installing a firmware update |
| Blinking blue | Ready to pair |
| Blinking amber | No internet connection |
| Solid red | Hardware fault |

If the light blinks amber for more than five minutes, the camera cannot reach Lumen Command. Check the network cable and firewall rules. See **Troubleshooting**.

## Move or remove a camera

To move a camera to another site, open **Camera settings → General → Site** and choose the new site. The camera's recordings stay with the camera.

To remove a camera from your organization, open **Camera settings → Advanced** and select **Remove camera**. Removing a camera erases its onboard video and frees its license so you can assign the license to another camera. Removing a camera cannot be undone.

## Frequently asked questions

### Why does Lumen Command say the camera is already claimed?

A Lumen camera can belong to only one organization. If a camera was previously added to another organization, that organization must remove it first. If you bought the camera from an authorized reseller and see this message, contact Lumen support with the serial number and your proof of purchase.

### Can I add a camera before it is installed?

Yes. Lumen recommends pairing cameras at a desk before mounting them. A paired camera keeps its name, site, and settings when you move it to its final location.

### How many cameras can one organization have?

There is no limit on the number of cameras in a Lumen organization. Each camera needs its own license.
