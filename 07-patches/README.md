# Patch Contract

The core does not ship a large specialist patch library. Detailed specialist patches belong in packages.

The integrated [Foundational Habits Library](../10-habits/README.md) provides generic candidate actions. A habit becomes a patch only when it is connected to:

- a stated goal;
- an owner context;
- an agreed trigger and frequency;
- a success indicator;
- a review condition;
- a safety boundary.

A valid patch contains:

- ID and name;
- domain and package, if any;
- target;
- use conditions;
- smallest viable action;
- trigger/context;
- frequency and duration;
- success indicator;
- review questions;
- stop/escalation conditions;
- related theory and workflow.

Use [`template.md`](template.md) when creating a new patch.
