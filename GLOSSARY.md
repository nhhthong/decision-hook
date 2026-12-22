# Decision Hook

Records a team's decisions where they are made and flags work that goes against them.

## Language

**Decision**:
A choice the team has made, with its reason and who made it, belonging to one project. It is active, superseded or retired.
_Avoid_: ADR, rule, policy

**Supersede**:
A person replaces an active decision with a newer one. The old decision stays in history.
_Avoid_: delete, overwrite

**Retire**:
A person withdraws an active decision without a replacement. It stays in history and leaves conflict checks.
_Avoid_: delete, archive

**Still valid?**:
The question the panel asks when one decision was dismissed as Not a conflict on three or more tickets.

**Candidate**:
An active decision that looks related to an issue but has not been judged to contradict it.
_Avoid_: match, hit

**Conflict**:
An issue that goes against an active decision. When no judgement is available, a candidate is shown as a "possible conflict".
_Avoid_: warning, violation

**Dismissal**:
A person's statement that one decision and one issue are not in conflict ("Not a conflict").
_Avoid_: ignore, mute
