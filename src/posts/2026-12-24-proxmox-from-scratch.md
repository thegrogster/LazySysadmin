---
title: "Proxmox from scratch: lock the door before you move in"
description: Turn a scrap computer into a Proxmox server, with a sensible name, strong passwords and two-factor login in place before anything else goes on it.
---

Every home lab starts with one computer that you're willing to wipe. By the end of this post, yours will be running Proxmox, up to date, and protected by two-factor login. It won't do anything useful yet, and that's on purpose. Security is easy on an empty server and a chore on one that already runs your house.

Set aside an evening. Most of it is waiting for progress bars.

## What Proxmox is

[Proxmox VE](https://www.proxmox.com/en/products/proxmox-virtual-environment/overview) turns one computer into many. You install it instead of Windows, then create virtual machines and containers on it from a web page. One can block ads, another can run a Minecraft server, and if you break one, the others don't notice. It's free, with paid support for businesses that want it.

## The computer

Mine is a small office PC, put together from scrap parts:

| Part | What I used |
|------|-------------|
| Computer | Lenovo ThinkCentre M75q Gen 2, a one-litre mini PC |
| Processor | AMD Ryzen 7 PRO 5750GE (8 cores), with built-in Radeon graphics |
| Memory | 32 GB DDR4-3200 (two 16 GB sticks from different makers) |
| Storage | One 512 GB NVMe drive |

You don't need to match it. Prices here are Canadian, as of December 2026:

- **About $100** can get you a similar used PC with 16 GB of memory and a 256 GB SSD. That's plenty to start with.
- **About $300** gets you to what I have, if you can find the memory. 16 GB modules are scarce right now, and memory and SSD prices are up.

I'd start with the cheaper one and add memory when you run short. Check which kind it takes before you buy: small PCs like this one use laptop-size modules, called SO-DIMMs.

Here's what matters when you're digging through the parts bin:

- **A 64-bit processor with virtualization.** Almost any desktop chip from the last ten years has it. Intel calls it VT-x and AMD calls it AMD-V or SVM.
- **Memory first.** You'll run out of memory long before you run out of processor. 8 GB is enough to learn on. 16 GB or more is comfortable.
- **An SSD.** Several systems sharing one old hard drive is misery.
- **A network port.** Plan on a cable, because the installer doesn't set up Wi-Fi.

Built-in graphics are a bonus. They give you a picture during setup without a separate graphics card, and can convert video later on.

## Before you install

**Copy off anything you want to keep.** The installer erases the whole drive you point it at.

**Get a password manager.** You're about to create several passwords that you'll never want to type from memory. Bitwarden and KeePassXC are both good and free. Don't plan to keep the only copy of this server's passwords on this server.

**Get an authenticator app** on your phone. Any app that shows six-digit codes will do.

**Pick an address.** A server should stay at the same address. Look at your router's settings, find the range it hands out automatically, and choose a free address outside it. I'll use `192.168.1.50` in the examples.

## What to call it

The installer asks for a full hostname, such as `pve01.home.arpa`. Think about it for a minute, because renaming a Proxmox server after you've put things on it is a pain.

- **Keep it short and boring.** You'll type it a lot.
- **Name the machine, not the job.** "minecraft" stops making sense the day it also runs your backups.
- **Leave room for a second one.** You think you'll only have one. `pve01` knows better.
- **Use `home.arpa` for the second half** if you don't own a domain. It's [set aside for home networks](https://www.rfc-editor.org/rfc/rfc8375), so it will never clash with a real website.

## Install Proxmox

1. Download the Proxmox VE ISO from the [official downloads page](https://www.proxmox.com/en/downloads). I'm on version 9.
2. Check that the download is intact. In PowerShell, run the command below and compare the result with the SHA256 on the downloads page:

   ```powershell
   Get-FileHash .\proxmox-ve_*.iso
   ```

3. Write it to a USB stick with [Rufus](https://rufus.ie) or [balenaEtcher](https://etcher.balena.io). This erases the stick. If Rufus asks which mode to use, choose **DD**.
4. Start the computer and open its BIOS, usually with Delete or F2. On a ThinkCentre like mine it's F1. Turn on virtualization (VT-x, AMD-V or SVM). If there's a setting for what happens after a power failure, set it to turn back on.
5. Boot from the USB stick and choose the graphical installer.
6. Pick the drive, your country and your time zone.
7. Set the root password. Use your password manager to generate it, 20 characters or more. You'll have to type this one by hand at least once, so a passphrase of six random words is a good choice.
8. Enter an email address you read. Proxmox sends its warnings there once email is set up.
9. Enter the hostname and the address you picked. The gateway is your router's address.
10. Install, pull the USB stick out, and let it restart.

You can now unplug the monitor and keyboard. From another computer, go to `https://192.168.1.50:8006`, using your own address.

Your browser will warn you about the certificate. That's expected here: the server made its own, and your browser has never met it. Log in as `root`, with the realm set to **Linux PAM**.

## Two-factor login, before anything else

This web page controls every system you'll ever put on this machine. A password alone isn't enough for that.

1. Go to **Datacenter → Permissions → Two Factor**.
2. Choose **Add → TOTP**, and pick `root@pam`.
3. Scan the QR code with your authenticator app, enter the code it shows, and save.
4. Choose **Add → Recovery Keys** for the same user. Print them, or write them down and put them somewhere safe. Each key works once, and they're your way back in when your phone goes for a swim.

**Test it before you log out.** Open a private browser window and log in there. If something's wrong, you still have the first window open to fix it.

If your codes are rejected, stop guessing and check the clock on the server. The codes depend on the time, so a server that's a few minutes off will refuse every one. After eight wrong codes Proxmox turns them off for that account, and you'll need a recovery key to get back in.

## Stop using root

Root can do anything, including things you didn't mean. Make yourself an everyday account:

1. Go to **Datacenter → Permissions → Users → Add**. Set the realm to **Proxmox VE authentication server** and give it its own generated password.
2. Go to **Datacenter → Permissions → Add → User Permission**. Set the path to `/`, pick your new user, and choose the **Administrator** role.
3. Add two-factor login and recovery keys to this account too.

Log in with this one from now on. A few jobs still insist on root, and Proxmox will tell you when you hit one.

## Close the side door

Here's the part that's easy to miss: two-factor login protects the web page, but not SSH, the remote command line. Out of the box, SSH still lets root in with only a password. Keys fix that.

On your own Windows computer, open PowerShell and make a key. Give it a passphrase when it asks:

```powershell
ssh-keygen -t ed25519
```

Then copy the public half to the server:

```powershell
type $env:USERPROFILE\.ssh\id_ed25519.pub | ssh root@192.168.1.50 "cat >> /root/.ssh/authorized_keys"
```

Run `ssh root@192.168.1.50`. It should ask for your key's passphrase, not root's password. **Don't go on until that works.**

Once you're in, turn off password logins:

```bash
cat > /etc/ssh/sshd_config.d/10-keys-only.conf <<'EOF'
PasswordAuthentication no
KbdInteractiveAuthentication no
EOF
sshd -t && systemctl reload ssh
```

Leave that window open and connect from a second one to make sure you still can. If you ever lock yourself out, plug a monitor and keyboard back in: the root password still works there.

## Get updates working

A new install looks for updates in the paid repository, so updates fail until you point it at the free one.

1. Select your server on the left, then **Updates → Repositories**.
2. Select each entry marked **enterprise** and choose **Disable**.
3. Choose **Add**, pick **No-Subscription**, and add it.
4. Go back to **Updates**, choose **Refresh**, then **Upgrade**. Restart if it installed a new kernel.

Proxmox says the free repository isn't tested as heavily and doesn't recommend it for production. It's what I use at home. You'll also see a "No valid subscription" message when you log in. It's only a reminder, so click OK.

## One rule for later

**Never forward port 8006 on your router.** This page should only be reachable from inside your home. There are safe ways to reach your lab from elsewhere, and they'll get their own post.

## Where you are now

- The server has a name you can live with
- Its address won't change
- Every password is long, different, and in your password manager
- Root and your everyday account both need a code to log in
- Recovery keys are on paper
- SSH only accepts your key
- Updates work

That's a dull evening's work, and you only have to do it once. Next time we'll put something on it.
