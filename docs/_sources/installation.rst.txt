Installation
============

Download TIde from the `download page <https://xsamuraicoder.github.io/TIde/>`_, which offers the
file for the system you're on, or from the `latest release
<https://github.com/XSamuraiCoder/TIde/releases/latest>`_. You can also use it in your browser
without installing anything (see :doc:`web`). In the file names below, ``<version>`` is the
release's version, such as |release|.

.. list-table::
   :header-rows: 1
   :widths: 24 76

   * - System
     - How
   * - Windows, macOS, Linux
     - The installers below. These are the full desktop app.
   * - Android
     - The APK: see `Android`_.
   * - iPhone and iPad
     - The IPA, installed with AltStore, Sideloadly or LiveContainer: see `iPhone and iPad`_.
   * - Any browser
     - :doc:`web`, with nothing to install.

macOS
-----

1. Download ``TIde_<version>_aarch64.dmg`` for a Mac with Apple Silicon (M1 and later), or
   ``TIde_<version>_x64.dmg`` for an Intel Mac. Not sure? Apple menu → **About This Mac**:
   "Chip: Apple M…" is Apple Silicon.
2. Open the ``.dmg`` and drag **TIde** into **Applications**.
3. **Run this once in Terminal before opening TIde:**

   .. code-block:: sh

      xattr -cr /Applications/TIde.app

.. important::

   TIde isn't signed with an Apple developer certificate, so macOS quarantines the downloaded app
   and, when you open it, says **"TIde is damaged and can't be opened"** or that Apple can't check
   it for malicious software. It isn't damaged: ``xattr -cr`` removes the quarantine mark, and TIde
   then opens normally. You only do it once; TIde's own updates aren't quarantined.

The ``.app.zip`` files hold the same ``TIde.app`` without an installer: unzip it, move it where you
like, and run ``xattr -cr`` on it there, for example ``xattr -cr ~/Downloads/TIde.app``.

Windows
-------

- **Installer:** ``TIde_<version>_x64-setup.exe``, or ``TIde_<version>_x64_en-US.msi``. TIde isn't
  signed with a code-signing certificate, so Windows may show **"Windows protected your PC"**: click
  **More info**, then **Run anyway**.
- **Portable:** ``TIde_<version>_x64-portable.exe`` runs on its own, with nothing to install. It
  needs WebView2, which Windows 11 already includes, and it keeps your programs in your user folder.

Linux
-----

- **Debian, Ubuntu and similar:** ``sudo apt install ./TIde_<version>_amd64.deb``
- **Fedora, openSUSE and similar:** ``sudo dnf install ./TIde-<version>-1.x86_64.rpm``
- **Any distribution:** ``chmod +x TIde_<version>_amd64.AppImage``, then run it.

Android
-------

1. On the phone, open the `download page <https://xsamuraicoder.github.io/TIde/>`_ and choose
   **Android**, or download ``TIde_<version>_android.apk`` from the release. (The newest Android
   builds are on the **Nightly** tab until the next release.)
2. Open the downloaded file. Android asks once to allow installs from your browser: allow it, then
   install.
3. Open **TIde**.

The APK works on 64-bit and 32-bit phones and tablets, and on x86 emulators such as Waydroid. Every
build is signed with the same key, so a new APK installs over the old one and keeps your projects.

Projects live in the app's own storage: **File → Open folder…** shows a list of them, with
**New project…**. See :doc:`phones` for what the phone app can and can't do, and the native
toolchain that builds C programs on the phone.

iPhone and iPad
---------------

The iPhone and iPad app is ``TIde_<version>_ios.ipa``. Apple only lets apps from the App Store or a
developer account run, and TIde's IPA is **not signed by Apple**, so it needs a sideloading app that
signs it with your own Apple ID (a free one works). Pick one:

**AltStore or SideStore**
   Install AltStore on a computer (or SideStore on the phone), then in the app choose **My Apps → +**
   and pick the IPA. With a free Apple ID the app stops opening after 7 days, and AltStore renews it
   when it can reach your computer.

**Sideloadly** (Windows and macOS)
   Connect the phone, drag the IPA into Sideloadly, enter your Apple ID and press **Start**. Free
   Apple IDs have the same 7-day limit.

**LiveContainer**
   LiveContainer is an app that runs other apps' IPAs inside itself, so only LiveContainer has to be
   signed and re-signed, not each app. Install LiveContainer with AltStore or SideStore, then open
   it, press **+**, choose the TIde IPA from the Files app, and open TIde from LiveContainer's list.
   TIde hasn't been tested there yet: if it doesn't start, `report it
   <https://github.com/XSamuraiCoder/TIde/issues>`_ with your iOS and LiveContainer versions.

To get the IPA onto the phone, open the download page in Safari and tap **iPhone and iPad** (the
newest iOS builds are on the **Nightly** tab until the next release). Safari saves it in the Files
app, in **Downloads**. From there, share it to AltStore, Sideloadly's workflow, or LiveContainer.

Without a computer or a sideloading app, use :doc:`web` instead: in Safari, **Share → Add to Home
Screen** makes TIde an app that works offline.

Opening links
-------------

On the desktop, TIde opens ``tide://`` links, so a web page can start it:

``tide://extension/<id>``
   Opens TIde and asks to install that extension from the published list (see
   :doc:`using-extensions`). The **Install** buttons on the extensions page use it.

``tide://open?path=<path>``
   Opens a file or folder.

Only one TIde runs at a time: opening a ``.TIdeex`` file or a link while it's running brings it to
the front.

Updates and nightlies
---------------------

The installed desktop app updates itself: it checks for a new release when it starts and offers it,
with its release notes. The portable exe and the ``.app.zip`` don't update themselves.

The Android app downloads the new APK over Wi-Fi (mobile data if you choose), with a progress bar, and
opens Android's installer, which installs it over the old one.

The iPhone app asks the app it was installed with to do it: AltStore and SideStore open with the IPA's
link and install it over the old TIde. Inside LiveContainer the app downloads the IPA itself, with a
progress bar, unpacks the app over its own folder in LiveContainer's Applications, and closes. Open TIde
again from LiveContainer to run the new version. If that fails it offers the IPA to the share sheet.
If the app can't tell what installed it, it downloads the IPA for you to open in your sideloading app.

The Nightly channel also offers a release when it is newer than the newest nightly.

**Settings → Updates → Update channel** switches to **Nightly**: every build of TIde's ``main``
branch, with the newest changes before they're released. A nightly is numbered after the release it
leads to (``2.0.2-51`` comes before ``2.0.2``), so the next stable release still reaches nightly
users. The nightly installers are on the
`latest build <https://github.com/XSamuraiCoder/TIde/releases/tag/latest>`_ prerelease; on Linux
they're the ``.deb`` and the AppImage, since an ``.rpm`` can't carry a nightly's version. The
nightly Android and iPhone builds are there too, and the phone apps' update channel is in the same
setting.
