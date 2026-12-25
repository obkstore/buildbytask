# Local browser test policy

Every browser check must import `scripts/browser-test-profile.mjs` and create a run with `createBrowserTestRun()`. The helper creates a unique temporary profile under the operating system temp directory, outside this project, and writes an ownership marker for that run.

Register only the browser process started by that run. Before cleanup, the helper verifies the profile is inside the OS temp directory and that its marker belongs to the current run. It then closes only registered process IDs and removes the profile. Never reuse the user's normal browser profile, and never open or read `Cookies`, `Login Data`, or other browser databases.
