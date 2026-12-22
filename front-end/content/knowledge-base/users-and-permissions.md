---
title: Users and permissions
category: Administration
summary: The four Lumen Command roles, site-level access, inviting and removing users, resetting your password, and two-step verification.
updated: Dec 21, 2026
order: 10
---

# Users and permissions

Lumen Command controls who can see video and change settings with roles and site access. This article explains each role, how to invite and remove users, how to reset a password, and how to set up two-step verification.

## Roles

Every Lumen Command user has one role: Organization admin, Site manager, Operator, or Viewer.

| Permission | Organization admin | Site manager | Operator | Viewer |
| --- | --- | --- | --- | --- |
| Watch live video and playback | Yes | Yes | Yes | Yes |
| Use motion search | Yes | Yes | Yes | Yes |
| Export clips and save incidents | Yes | Yes | Yes | No |
| Create share links | Yes | Yes | No | No |
| Create alert rules | Yes | Yes | Own alerts only | No |
| Add, move, and remove cameras | Yes | Yes | No | No |
| Change camera settings | Yes | Yes | No | No |
| Invite and remove users | Yes | Site users only | No | No |
| Manage licenses and billing | Yes | No | No | No |
| View the audit trail | Yes | No | No | No |
| Change organization security settings | Yes | No | No | No |

Every organization must have at least one Organization admin. Lumen recommends having at least two Organization admins so that someone can always manage the account.

## Site access

Site access controls which sites a user can see. Organization admins have access to every site. Site managers, Operators, and Viewers only see the sites they are given access to.

For example, a store manager can be a Site manager for "Store 12" only, and see no other stores in Lumen Command.

To change a user's site access, open **Settings → Users**, select the user, and choose sites under **Site access**.

## Invite a user

To invite a user, an Organization admin or Site manager sends an invitation from Lumen Command.

1. Open **Settings → Users** and select **Invite user**.
2. Enter the person's email address.
3. Choose a role and the sites they can access.
4. Select **Send invitation**.

The invitation email stays valid for 7 days. If it expires, select **Resend invitation** on the user's row.

## Remove a user

To remove a user, open **Settings → Users**, select the user, and select **Remove user**. Removed users are signed out of Lumen Command on every device immediately.

Removing a user does not delete their incidents, exports, or audit trail entries. Share links the user created stay active until they expire; revoke them from **Sharing → Active links** if needed.

## Reset your password

To reset your Lumen Command password, use the **Forgot password** link on the sign-in page.

1. Go to command.lumencloud.net and select **Forgot password**.
2. Enter the email address you use for Lumen Command.
3. Open the reset email and select **Reset password**. The reset link expires after 1 hour.
4. Choose a new password with at least 12 characters. You cannot reuse your last 5 passwords.

Resetting your password signs you out of Lumen Command on every other device.

> Note: If your organization uses single sign-on (SSO), reset your password with your company's identity provider instead. The Lumen Command password reset does not apply to SSO users.

### Reset another user's password

Organization admins cannot see or set another user's password. To help a user who is locked out, open **Settings → Users**, select the user, and select **Send password reset email**.

## Two-step verification

Two-step verification adds a second sign-in step with a 6-digit code from an authenticator app or a security key. Two-step verification is available; organization admins can require it.

To turn on two-step verification for your account:

1. Open **Profile → Security**.
2. Select **Turn on two-step verification**.
3. Scan the QR code with an authenticator app, or register a security key.
4. Enter the 6-digit code to confirm.
5. Save your 10 recovery codes in a safe place. Each recovery code works once.

To require two-step verification for everyone, an Organization admin opens **Settings → Security** and turns on **Require two-step verification**. Users without it are asked to set it up the next time they sign in.

## Single sign-on

Enterprise organizations can sign in with single sign-on (SSO) through SAML 2.0. Lumen Command supports Okta, Microsoft Entra ID, and Google Workspace as identity providers. Set up SSO in **Settings → Security → Single sign-on**.

## Frequently asked questions

### I lost my phone and can't get my two-step verification code. What do I do?

Sign in with one of your recovery codes. If you don't have your recovery codes, ask an Organization admin to reset two-step verification for your account from **Settings → Users**.

### Can one person belong to two Lumen organizations?

Yes. One email address can belong to several Lumen organizations. Switch organizations from the organization menu at the top left of Lumen Command.

### Can I limit a user to certain cameras instead of whole sites?

No. Access in Lumen Command is set per site. To limit a user to certain cameras, place those cameras in a separate site.
