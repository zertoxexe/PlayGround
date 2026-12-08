# THE UNDERWORLD — playable prototype

An original, browser-playable 3D vertical slice for the requested underwater action-adventure. This prototype includes a third-person swimming controller, sword combat, dodge, block, Aries' Ocean Power **ARISE**, a hostile sentinel, a gate guardian boss, oxygen/health/power HUD, Queen memory dialogue, a healing checkpoint, pause/restart screens, and touch controls. It is an early prototype, not the complete ten-boss story game.

## Run locally

```sh
npm install
npm run dev
```

Open the Vite URL (usually `http://localhost:5173`). The app uses locally bundled Three.js; after installation/build it does not fetch gameplay code or assets from the network and can run offline. No ads or account are used. The custom characters and environment are original, procedural prototype geometry, not realistic scanned/production character assets.

## Controls

- **WASD / arrow keys** move and swim; drag the scene (touch) or use mouse pointer-lock to look around.
- **Space / J** sword slash.
- **Shift** dodge; **Q** hold guard; **E** ARISE Ocean Power.
- On touchscreens use the left virtual stick and on-screen action buttons. Tap Pause for the menu.
- Follow the ruined avenue, defeat the sentinel, cross the glowing checkpoint, then defeat the gate guardian. The checkpoint restores health and oxygen, and stores the checkpoint, health, oxygen, power, and sentinel status in this browser's local storage. Reloading after attuning it offers **Continue Descent** at the checkpoint; **Restart Descent** clears the local save. This save is device/browser-local, not cloud-synced. Oxygen slowly drains; at zero it begins to damage Aries.

## Android and phone-only workflow

This repository is a web game first and includes Capacitor Android export configuration. You do **not** need a PC to play/test the prototype:

1. Open the repository in a cloud development workspace such as GitHub Codespaces from your phone browser (or use another browser-based Node workspace).
2. In its terminal run `npm install` then `npm run dev -- --host 0.0.0.0` and open the forwarded port 5173. For an offline installable web app, run `npm run build`; host the generated `dist/` directory, then open it on Android and use Chrome's **Add to Home screen**. A network connection is needed to first load a hosted version; once browser-cached, offline behavior depends on the host/PWA cache and is not guaranteed by this prototype.
3. For a native Android package in the cloud workspace, run `npm run build`, `npx cap add android`, `npx cap sync android`, then build the generated Android project using a workspace with Android SDK/Gradle installed (`cd android && ./gradlew assembleDebug`). Install the resulting `android/app/build/outputs/apk/debug/app-debug.apk` on the phone. Android SDK/Gradle must be provisioned in that cloud workspace; this repository cannot build an APK directly on an Android phone by itself.

## Performance

The game lowers antialiasing, shadows, particle count, and pixel ratio on touch devices. Three.js renderer quality is selected from device capabilities. The scene and UI resize to the viewport. The prototype is not yet a signed Play Store release and has not been tested on a range of Android hardware.

## Story boundary

The opening preserves the Bermuda Triangle submarine disaster separating Aries and Fritz, and the Queen's training of Aries. This vertical slice does not depict Fritz's fate, the Trident's full history, the Leviathan/Cathulu finale, or a full cast. It does not portray Raja or Maharaja as gods. The gate guardian is a prototype encounter, not a newly asserted member of the canonical ten-boss sequence. Future development can add the full supplied story without changing its established events.
