# Replay v1 in Palimpsesto

Palimpsesto consumes the `nexus.replay` version 1 contract defined by Mythos commit `8b72b50c2747ebc11d8095b28d935aca3a823914`.

The byte-identical fixture is `tests/fixtures/nexus-replay-v1.json`. The host restores actors and events in an isolated Nexus session, rejects unknown versions or any invalid later event, and replaces live state only after the complete replay succeeds.

Run:

```sh
godot --headless --path palimpsesto --script tests/nexus_replay_v1.gd
```

This test covers the portable Nexus replay contract. Mission-specific validation, checkpoint rotation and gameplay restoration remain separate Palimpsesto gates.
