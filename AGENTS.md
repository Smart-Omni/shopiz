# UI redesign rules

These rules apply to all UI redesign work in this repository.

- Work on `codex/ui-redesign` only. Do not make redesign changes on `develop` or `main`.
- Complete and verify each discrete change, then create a local commit before starting the next change. Do not batch unrelated changes into one commit.
- Preserve all existing functions, application logic, and APIs. Do not change their implementations, signatures, contracts, endpoints, request/response formats, or behavior. Limit redesign edits to presentation and styling while retaining existing bindings and handlers.
- Obtain the user's explicit approval before every push. Push only to `codex/ui-redesign`; never push redesign changes to another branch.
- Never merge redesign work into `develop` or `main` without explicit user authorization.
