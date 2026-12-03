# Nexus namespace registry in Palimpsesto

Palimpsesto executes the namespace contract defined by Mythos commit `14dcbb39ebb7706da6495b508e9bd65050c0175c`.

The GDScript adapter and fixture are byte-identical to Mythos. The registry is additive and does not rewrite current world, actor or event IDs, so replay v1 and existing checkpoints keep their serialized form.

Run:

```sh
godot --headless --path palimpsesto --script tests/nexus_namespaces_v1.gd
```

Adopting the registry at a future authoring boundary requires an explicit integration change; this test verifies reservations, ownership conflicts, invalid inputs and transactional restore without silently changing the game runtime.
