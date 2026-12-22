---
title: Getting started with Lumen
category: Getting started
summary: How Lumen Cloud Cameras work, and how to create your organization, set up your first site, and add your first camera.
updated: Dec 21, 2026
order: 1
---

# Getting started with Lumen

Lumen Cloud Cameras is a cloud-managed video security system. Lumen cameras record video locally, and you manage every camera, site, and user from Lumen Command, the Lumen web and mobile app. There is no video recorder box, no server to maintain, and no software to install on a computer.

This guide walks you through creating your organization, setting up your first site, and adding your first camera. Most teams finish in under 30 minutes.

## How a Lumen system works

A Lumen system has three parts: Lumen cameras, Lumen Command, and a license for each camera.

- **Lumen cameras** record video to their own onboard storage. Every Lumen camera model has between 128 GB and 512 GB of onboard storage, depending on the model.
- **Lumen Command** is the web and mobile app where you watch live video, review recordings, manage alerts, and add users. Lumen Command is available at command.lumencloud.net and in the iOS and Android app stores.
- **A Lumen license** activates each camera in Lumen Command and sets how long video is kept. There is one license per camera.

Video records to the camera first, and Lumen Command streams it on demand. When you open live view or play back a recording, the camera sends that video to your browser or phone over an encrypted connection. Lumen cameras do not upload all of their video to the cloud unless Cloud Backup is turned on.

> Note: Lumen cameras only need outbound access on TCP port 443. You never need to open inbound ports or set up port forwarding on your router.

## Key terms

| Term | Meaning |
| --- | --- |
| Organization | Your company's account in Lumen Command. Billing, users, and licenses belong to the organization. |
| Site | A physical location, such as an office, warehouse, or store. Every camera belongs to one site. |
| Camera | A single Lumen camera, identified by its serial number. |
| License | The subscription that activates one camera for a fixed term. |
| Lumen Command | The web and mobile app used to manage your Lumen system. |

## Create your organization

To create your Lumen organization, sign up in Lumen Command with your work email and verify your email address. The person who creates the organization becomes its first Organization admin.

1. Go to command.lumencloud.net and select **Create organization**.
2. Enter your work email, your name, and your company name.
3. Open the verification email from Lumen and select **Verify email**. The verification link stays valid for 24 hours.
4. Choose a password with at least 12 characters.
5. Turn on two-step verification when Lumen Command prompts you. Organization admins can later require two-step verification for every user.

> Tip: Use your company's legal name for the organization. The organization name appears on invoices and on the warranty records for your cameras.

## Set up your first site

Sites group cameras by physical location and control who can see them. Create a site for each building or location before you add cameras.

1. In Lumen Command, open **Sites** and select **New site**.
2. Enter the site name and street address. Lumen Command uses the address to set the site's time zone, which controls recording timestamps and alert quiet hours.
3. Select **Create site**.

You can rename a site, change its address, or move cameras between sites at any time from **Sites → Site settings**.

## Add your first camera

To add a camera to Lumen Command, connect the camera to power and the internet, then pair it using its serial number or the QR code on the camera.

1. Connect the camera to a Power over Ethernet (PoE) switch or injector. The Lumen Mini M20 can also connect over Wi-Fi.
2. Wait until the camera's status light blinks blue, which means the camera is ready to pair.
3. In Lumen Command, open **Cameras** and select **Add camera**.
4. Scan the QR code on the camera with the Lumen Command mobile app, or type the 12-character serial number printed on the label.
5. Choose the site for the camera and give it a descriptive name, such as "Loading dock - east".

When the status light turns solid white, the camera is online and recording. A new camera may install a firmware update during its first boot, which can take up to 10 minutes. See **Adding cameras** for the full pairing guide.

## What to do next

After your first camera is online, most teams complete these steps:

- Invite teammates and assign roles in **Settings → Users**. See **Users and permissions**.
- Set up motion zones and notifications. See **Alerts and motion detection**.
- Check that your network meets the bandwidth and firewall requirements. See **Network requirements**.
- Confirm your license tier and retention period. See **Licensing and billing**.

## Frequently asked questions

### Do I need a computer or server on site to run Lumen?

No. Lumen cameras record to their own onboard storage and connect directly to Lumen Command. You only need a network switch that provides Power over Ethernet, or Wi-Fi for the Lumen Mini M20.

### Can I try Lumen before buying?

Yes. Lumen offers a 30-day free trial that includes one Lumen Dome D40 camera and a Standard license. Contact the Lumen sales team to request a trial camera.

### Which browsers does Lumen Command support?

Lumen Command supports the two most recent versions of Chrome, Edge, Firefox, and Safari. The Lumen Command mobile app requires iOS 16 or later, or Android 12 or later.
