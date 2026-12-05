# Home Tabs asset guide for Codex

Integrate the Home Tabs artwork into My Home’s Expo web favicon and native splash screen. The current checkout already has the assets and configuration. Use the steps below to verify them or apply the same setup in another checkout.

## Assets

| File | Format | Use |
| --- | --- | --- |
| [home-tabs-favicon.png](./home-tabs-favicon.png) | 64 × 64 PNG with a Clean Utility blue background | Browser tab favicon. Expo SDK 58 generates 16, 32, and 48 px entries in `favicon.ico`. |
| [home-tabs-splash.png](./home-tabs-splash.png) | 1024 × 1024 transparent PNG with the white Home Tabs mark | Native splash image for iOS and Android. The splash plugin supplies the blue background. |

## Apply the configuration

1. Read the project’s `AGENTS.md` and check the Expo SDK major version in `package.json`. This guide was verified against SDK 58.
2. Place both PNGs in `assets/images/` using the filenames in the table.
3. In `app.json`, set `expo.web.favicon` to `./assets/images/home-tabs-favicon.png`. Keep any other `expo.web` properties, including `output`. [Expo web favicon reference](https://docs.expo.dev/versions/v58.0.0/config/app/#favicon)
4. Update the options in the existing `expo-splash-screen` entry under `expo.plugins` with the values below. Preserve other plugin options and entries. [Expo splash screen plugin reference](https://docs.expo.dev/versions/v58.0.0/sdk/splash-screen/#configuration)

   ```json
   [
     "expo-splash-screen",
     {
       "backgroundColor": "#174EBD",
       "image": "./assets/images/home-tabs-splash.png",
       "imageWidth": 112
     }
   ]
   ```

The launcher icon is configured separately through `expo.ios.icon` and `expo.android.adaptiveIcon`. This handoff covers the favicon and splash only. [Expo app icon guide](https://docs.expo.dev/develop/user-interface/splash-screen-and-app-icon/#app-icon)

## Verify the result

- Check that both configured paths resolve from the project root. Verify the favicon is 64 × 64 and the splash PNG is 1024 × 1024 with transparent corners.
- Run the project’s lint and typecheck commands. For this npm checkout, use `npx expo lint` and `npx tsc --noEmit`.
- On the next authorized local web preview, open the app in a browser and look for the blue Home Tabs mark in the tab. Use a private window if the browser has cached the previous favicon.
- On the next preview or production build, ask the user to cold-launch the app on their phone. Check that the white mark is centered and fully visible on the `#174EBD` background. Native splash changes require a new app binary, and Expo recommends a preview or production build for this check. [Expo splash screen testing guide](https://docs.expo.dev/develop/user-interface/splash-screen-and-app-icon/#test-your-splash-screen)
