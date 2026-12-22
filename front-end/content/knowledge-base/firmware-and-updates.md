---
title: Firmware and updates
category: Administration
summary: How Lumen cameras update automatically, how to set maintenance windows, choose a release channel, and roll back an update.
updated: Dec 21, 2026
order: 11
---

# Firmware and updates

Lumen cameras update their firmware automatically. Firmware updates fix security issues, improve image quality, and add features. This article explains when updates install, how to control them with maintenance windows and release channels, and how to roll back an update.

## How automatic updates work

Lumen releases camera firmware about once a month. When a new version is released, each camera downloads it in the background and installs it during the site's maintenance window.

- Installing an update takes about 3 minutes, including the restart.
- The camera's status light blinks white while it installs an update.
- The camera does not record for about 90 seconds while it restarts. Lumen Command marks the gap on the timeline as **Firmware update**.
- Cameras at the same site update one at a time, so neighboring cameras keep recording.

> Note: A new camera installs available updates during its first boot, before it starts recording. The first-boot firmware update can take up to 10 minutes.

## Maintenance windows

A maintenance window is the time of day when cameras at a site are allowed to install updates. The default maintenance window is 2:00 AM to 5:00 AM in the site's time zone, every day.

To change the maintenance window:

1. Open **Sites**, select the site, and open **Site settings → Maintenance window**.
2. Choose the days and a start time. Windows must be at least 2 hours long.
3. Select **Save**.

> Tip: Pick a time when the site is closed and nobody is watching live video, such as overnight for an office or early morning for a restaurant.

## Release channels

A release channel decides how soon a site receives new firmware.

| Channel | When updates arrive | Best for |
| --- | --- | --- |
| Stable | About 2 weeks after release | Most sites. This is the default. |
| Early | On the day of release | A test site where you want to try new features first |
| Delayed | About 6 weeks after release | Sites where changes need advance approval |

Security fixes rated critical install on every channel within 72 hours of release, during the next maintenance window.

Set the release channel in **Site settings → Firmware → Release channel**.

## Check a camera's firmware version

To check a camera's firmware version, open **Camera settings → Advanced**. Lumen Command shows the installed version, the date it was installed, and whether an update is waiting for the maintenance window.

To see the firmware version of every camera, open **Cameras** and add the **Firmware** column to the camera list.

## Update a camera now

To install a waiting update immediately instead of during the maintenance window, open **Camera settings → Advanced** and select **Update now**. Only Organization admins and Site managers can start an update manually.

## Roll back an update

If a firmware update causes a problem, you can roll a camera back to the previous version for up to 30 days after the update.

1. Open **Camera settings → Advanced**.
2. Select **Roll back to previous version**.
3. Confirm. The camera installs the previous version and restarts.

A rolled-back camera does not install the same version again automatically. It installs the next newer version during a future maintenance window. Critical security fixes cannot be rolled back.

## Release notes

Release notes for every firmware version are listed in Lumen Command under **Help → Firmware release notes**. Each release note lists new features, fixes, and the models it applies to.

## Frequently asked questions

### Can I turn off automatic updates?

No. Automatic updates keep Lumen cameras secure and cannot be turned off. Use a maintenance window and the Delayed release channel to control when updates install.

### Why does my camera show a gap in recording at night?

A short gap overnight is usually a firmware update during the maintenance window. Lumen Command labels these gaps as **Firmware update** on the timeline. The camera does not record for about 90 seconds while it restarts.

### What happens if the power goes out during an update?

Lumen cameras keep a backup copy of the previous firmware. If an update is interrupted, the camera restarts with the previous version and tries the update again during the next maintenance window.
