# Security

## Reporting a problem

Please do not open a public issue for a security problem. Use the private vulnerability report of the site that hosts the repository ("Report a vulnerability" under its Security tab on GitHub).

Say which version or commit, what happens, and how to reproduce it. You should get an answer within 7 days.

## Supported versions

Only the latest release gets fixes. The components are copied into your app, so a fix reaches you when you install the part again.

## What the kit does not do

- `LoginScreen` and the settings screen are screens only. Authentication, authorization, rate limiting and storage are up to your app, and must be checked on the server.
- Hiding or disabling a button does not protect anything.
- The demo console uses simulated data and sends nothing anywhere.
- The local registry server (`npm run registry`) is for your own computer. It listens on 127.0.0.1 only.
