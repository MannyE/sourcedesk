---
title: Network requirements
category: Setup
summary: Bandwidth per camera, firewall and port rules, the domains to allow, VLAN guidance, Wi-Fi for the Mini M20, and what happens during an internet outage.
updated: Dec 21, 2026
order: 5
---

# Network requirements

Lumen cameras are designed to work on standard business networks with minimal configuration. This article lists the bandwidth, firewall, and network settings Lumen cameras need, and explains how Lumen cameras behave when the internet connection goes down.

## Bandwidth

Lumen cameras use very little bandwidth when nobody is watching, because video records to the camera first and Lumen Command streams it on demand.

| Activity | Upload bandwidth per camera |
| --- | --- |
| Idle (recording locally, sending health data and thumbnails) | About 20 Kbps |
| One person watching live video or playback in standard quality | About 0.5 Mbps |
| One person watching live video or playback in high quality | About 2 Mbps |
| Cloud Backup (Enterprise licenses) | 1 to 4 Mbps, depending on model and motion |

Each camera uses about 20 Kbps when idle, and 0.5 to 2 Mbps for each person watching live video.

To estimate the upload bandwidth a site needs, multiply the number of cameras people watch at the same time by 2 Mbps, then add 20 Kbps for every camera at the site. For example, a site with 40 cameras where security staff watch 10 cameras at once needs about 20.8 Mbps of upload bandwidth.

> Tip: Lumen Command automatically lowers video quality when bandwidth is limited, so live view keeps working on slow connections.

## Firewall and ports

Lumen cameras need outbound TCP 443 only; no inbound ports and no port forwarding. All traffic between Lumen cameras and Lumen Command is encrypted with TLS 1.3.

| Direction | Protocol and port | Purpose |
| --- | --- | --- |
| Outbound | TCP 443 | All camera traffic to Lumen Command |
| Outbound | UDP 123 | Time sync (NTP). Optional, falls back to TCP 443. |
| Outbound | UDP 53 | DNS lookups to your local DNS server |
| Inbound | None | Lumen cameras never accept inbound connections |

## Domains to allow

If your firewall or web proxy filters traffic by domain, allow these domains for Lumen cameras and for computers that use Lumen Command:

- `*.lumencloud.net` for camera connections and Lumen Command
- `*.lumenvideo.net` for live video and playback streams
- `updates.lumencloud.net` for firmware updates
- `time.lumencloud.net` for time sync

Do not inspect or decrypt TLS traffic from Lumen cameras with a proxy. Lumen cameras verify the Lumen Command certificate and refuse connections that are intercepted, which makes the camera appear offline.

## VLANs and network segments

Lumen recommends placing cameras on their own VLAN, separate from employee and guest networks. A camera VLAN limits what a compromised device on another network can reach.

- The camera VLAN needs DHCP and DNS, plus outbound TCP 443 to the internet.
- Lumen cameras do not need to reach other devices on your network.
- Computers that view video do not need to be on the camera VLAN. Lumen Command streams video through the cloud, so viewers can be on any network with internet access.

Lumen cameras support static IP addresses. Set a static IP address in **Camera settings → Network** after the camera is paired.

## Wi-Fi for the Lumen Mini M20

The Lumen Mini M20 is the only Lumen camera that supports Wi-Fi. The Mini M20 supports Wi-Fi 6 on 2.4 GHz and 5 GHz networks with WPA2 or WPA3 security.

- Signal strength at the camera should be -65 dBm or stronger. Lumen Command shows the signal strength in **Camera settings → Network**.
- The Mini M20 does not support captive portals, such as guest networks that require a sign-in page.
- When both Ethernet and Wi-Fi are available, the Mini M20 uses Ethernet.

## Behavior during an internet outage

Cameras keep recording during an internet outage and sync health data when the connection returns. Because video records to the camera first, an internet outage does not create gaps in recordings.

During an outage:

- The camera keeps recording to onboard storage on its normal schedule.
- Lumen Command shows the camera as offline, and you cannot watch live video or playback from that camera.
- Motion alerts are not sent. Alerts are not queued and sent later.
- Cloud Backup pauses and catches up automatically when the connection returns.

When the internet connection returns, the camera reconnects within about one minute, and all video recorded during the outage is available for playback.

## Frequently asked questions

### Do Lumen cameras need a public IP address?

No. Lumen cameras only make outbound connections, so they work behind standard NAT routers and firewalls without a public IP address.

### Can Lumen cameras work on a network with no internet access?

No. Lumen cameras need internet access to connect to Lumen Command. Cameras keep recording during a temporary outage, but you cannot view video, receive alerts, or change settings until the connection returns.

### Does Lumen support IPv6?

Yes. Lumen cameras support both IPv4 and IPv6. Lumen cameras use IPv6 automatically when your network provides it.
