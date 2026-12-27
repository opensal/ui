# Security policy

## Reporting a problem

Please don't open a public issue. [Report it privately on GitHub](https://github.com/opensal/ui/security/advisories/new), or email **support@clinikapi.com** with "OpenSal UI security" in the subject. Tell us the affected file or item, what could happen, and how to reproduce it.

**Leave out real patient data.** If a report contains any, we delete it and let you know.

## What's in scope

The source in this repository and the registry files built from it. We especially want to hear about:

- a way for an agent to press a `personOnly` button, or to act without the confirmation your app asked for
- a way to read an `agentSecret` value through the agent bridge
- a component that runs script or follows an unsafe link from text it was given
- patient data being stored or logged by a component

## Supported versions

The latest release gets fixes. Components are copied into your project, so run `npx @opensal/ui@latest update` to get them. It leaves files you changed alone and names them, so you can bring the fix in yourself.
