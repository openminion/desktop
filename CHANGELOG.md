# OpenMinion Desktop Changelog

Status: active
Last updated: 2026-12-30

Notable user-facing changes to OpenMinion Desktop are recorded here.

## Unreleased

## 0.0.18 - 2026-12-30

This unsigned development release refreshes the all-platform Desktop packages
from the reviewed 0.0.17 source. It includes no application feature changes
after 0.0.17 and is not signed, notarized, stable, or eligible for automatic
application updates.

## 0.0.17 - 2026-12-28

- Keep queue move, remove, and run-next results visible after switching away
  and returning to a conversation. Refresh accepted changes and show rejected
  actions without altering another conversation or its draft.

- Reconcile queued-message results when returning to a conversation before the
  request finishes: show the current queue or rejection and clear only the
  unchanged accepted draft.

- Preserve newer unsent drafts when a queued-message acknowledgement arrives
  after switching conversations. Only the unchanged, accepted message is cleared.

- Add `/timeline [session-id]` to inspect canonical saved session history on
  runtimes that support `sessions timeline`, matching Focus's idle-only admission.

These entries describe source development, not a newly published binary.
Earlier notes retain the state at the time of each change; later entries can
supersede their limitations. Use [Current Capabilities](README.md#current-capabilities)
and [Desktop Commands](docs/commands.md) for today's supported boundary.

## 0.0.16 - 2026-12-14

This unsigned development release brings task run-now and scheduler status into
the `/tasks` command and aligns `/identity` admission with Focus. It is not
signed, notarized, stable, or eligible for automatic application updates.

## 0.0.15 - 2026-12-09

This unsigned development release makes application-release status distinct
from managed runtime updates, preserves identity drafts when validation changes,
and keeps image-reader selection explicit. Electron is updated to a patched
44.x version for the compromised-intermediate-certificate mitigation. It is
not signed, notarized, stable, or eligible for automatic application updates.

## 0.0.14 - 2026-12-02

This unsigned development release adds separate image-reader setup and credential
editing in Settings without changing the chat model. It also requires the daemon
capability check to succeed before reporting chat as ready. The all-platform
packages are not signed, notarized, stable, or eligible for automatic updates.

## 0.0.13 - 2026-11-21

This unsigned development release adds explicit selected-image input through
the current OpenMinion Core session API. It is not signed, notarized, stable,
or eligible for automatic updates.

- Select, preview, remove, and send images or screenshots with a message,
  including image-only messages, while preserving the existing main-process
  media owner and cleaning up failed drafts.

- Configure native image-capable and separate-reader model roles without
  changing existing text-only profiles or credential ownership.

- Keep image admission capability-gated and bounded, with native Electron
  flow coverage for selection, preview layout, sending, and settings.

## 0.0.12 - 2026-11-17

This unsigned development release aligns Desktop progress reporting with the
current OpenMinion CLI. It is not signed, notarized, stable, or eligible for
automatic updates.

- Show the canonical CLI progress text for 18 newer blockchain, commerce,
  security, and scheduler operations instead of the generic tool label, while
  preserving hidden-status filtering, diagnostic suppression, terminal-state
  precedence, and unknown-tool behavior.

## 0.0.11 - 2026-11-15

This unsigned development release refreshes the all-platform packages from the
current reviewed source and records OpenMinion 0.1.22 delegation, retained queue,
approval, and command-surface parity evidence. It includes no application code
changes after 0.0.10 and is not signed, notarized, stable, or eligible for
automatic updates.

## 0.0.10 - 2026-11-13

This unsigned development release refreshes the all-platform packages from the
current reviewed source and records updated OpenMinion 0.1.20 CLI-parity evidence.
It includes no application code changes after 0.0.9 and is not signed, notarized,
stable, or eligible for automatic updates.

## 0.0.9 - 2026-11-09

This unsigned development release refreshes the all-platform packages from the
current reviewed source. It includes no application behavior changes after
0.0.8 and is not signed, notarized, stable, or eligible for automatic updates.

## 0.0.8 - 2026-11-06

This unsigned development release refreshes the all-platform packages from the
current reviewed source. It includes no application behavior changes after
0.0.7 and is not signed, notarized, stable, or eligible for automatic updates.

## 0.0.7 - 2026-11-04

This unsigned development release protects unsaved Settings changes. It is not
signed, notarized, stable, or eligible for automatic application updates.

- Confirm before Close or Escape discards unsaved profile or credential edits,
  while preserving the existing immediate close path when nothing changed.

## 0.0.6 - 2026-11-01

This unsigned development release aligns the Desktop source release with the
normal public GitHub Releases that carry its verified packages. It is not
signed, notarized, stable, or eligible for automatic application updates.

- Accept the matching unsigned `desktop-dev-*` package record as a normal
  public Release while still requiring exact source, version, asset, size, and
  SHA-256 agreement before creating the Desktop source tag and prerelease.

## 0.0.5 - 2026-10-29

This unsigned development release keeps delegated-task inspection available
while a reply is active. It is not signed, notarized, stable, or eligible for
automatic application updates.

- Keep read-only delegated-task inspection, status, and results available while
  a reply is active, while continuing to disable cancellation until the reply
  finishes.

## 0.0.4 - 2026-10-28

This unsigned development release improves current-status reporting,
conversation workflows, keyboard continuity, and scheduled-work controls. It
is not signed, notarized, stable, or eligible for automatic application updates.

- Refresh `/model` from the selected conversation’s current daemon facts instead
  of the cached conversation list. Failed reads show the error without stale model details.

- Preserve keyboard focus when command results replace their focused controls, so
  Escape remains usable while browsing details. Background results leave typing focus alone.

- Add Conversation details and Export conversation to the conversation menu,
  making those workflows accessible without slash commands while preserving drafts.

- Show an explicit warning when an accepted schedule cannot be confirmed in the
  runtime's work list, with a read-only refresh instead of silently showing an
  empty list. Keep schedule creation in the CLI and avoid duplicate submissions.

- Preserve accepted task and scheduler mutations when their follow-up refresh
  fails, add visible Scheduled work access with bounded history, and keep
  task-specific writes fenced during active chat while allowing emergency
  scheduler pause and resume.

## 0.0.3 - 2026-10-27

This development release confirms tool-display command changes after the
preference is saved. It remains unsigned and is not an
automatic-update-eligible stable build.

- Confirm tool-display slash commands in chat after the preference is saved, and
  keep delayed save feedback from replacing a newer command or reopening dismissed output.

## 0.0.2 - 2026-10-26

This development release improves command handling, keyboard workflows, and
draft preservation. It remains unsigned and is not an automatic-update-eligible
stable build.

### Included changes

- Keep unsent chat drafts when choosing a command from Help or opening tool-access
  forms from a tool report. Inspecting commands no longer clears the composer.

- Preserve exact agent labels in `/agents` and `/agent` lookups, including
  repeated spaces, instead of silently changing the requested name.

- Make `/copy` skip empty saved replies like Focus, and keep delayed clipboard
  feedback from reopening dismissed results or replacing another command.

- Preserve spaces and line breaks in delegation instructions, show sync/async
  usage, and reject malformed or unsupported delegation forms before execution.

- Preserve newer chat-name edits made while Save or Reset name is still finishing,
  so the rename dialog stays open until the newer draft is saved or dismissed.

- Keep conversation search intact when Escape cancels active text composition;
  Escape outside composition still clears the search.

- Preserve keyboard focus and visible feedback when copying messages or code,
  including clipboard failures.

- Navigate Settings sections with Left/Right, Home/End and Enter/Space, with
  correctly labeled tabs and a single Tab stop for the selected section.

## 0.0.1 - 2026-10-26

The first versioned Desktop development release records source
[`v0.0.1`](https://github.com/openminion/desktop/releases/tag/v0.0.1) and the
matching unsigned packages in
[`desktop-dev-v0.0.1-build.4`](https://github.com/openminion/runtime/releases/tag/desktop-dev-v0.0.1-build.4).
It is an unsigned prerelease, not a signed or automatic-update-eligible build.

### Included changes

- Add a labeled Desktop screenshot to the README using non-private sample chat.

- Clarify packaged-app prerequisites, document Identity editing and verification,
  and correct the route to daemon diagnostics in Runtime settings.

- Clarify the README header with the polished project logo, a download link,
  contribution guidance, and the independent Desktop version.
- Correct native integration expectations for `/tool` status and `/graph`
  help; their output remains compared with the public CLI and daemon.
- Require LICENSE and NOTICE in packaged application archives and reconcile
  the remaining public-source launch gates with the expanded disclosure audit.

- Resolve agent and MCP reports using the selected session's canonical agent.
- Browse the complete global skill catalog and the selected agent's stored
  catalog through existing public OpenMinion operations.
- Add `/graph status` readiness reporting and report clipboard failures after
  the actual write completes.
- Prepare public contribution guidance, guided issue reports, download
  verification, and source-backed data/privacy documentation. Public source
  visibility and stable release approval remain separate gates.
- Clarify integration-test build prerequisites and require an explicit newer
  target in the documented private runtime-upgrade rehearsal.

### Earlier development notes

- Add compact language headers and Copy controls to chat code blocks, with
  keyboard scrolling and the same clipboard feedback as message actions.

- Start Desktop versioning at `0.0.1`, independently of the OpenMinion runtime
  and Electron. This identifies development builds; it is not a signed release.

- Preserve replacement drafts when leaving command mode, retain command arguments
  during selection, and show usage and contextual help without invoking an action.

- Confirm before discarding unsaved agent edits when switching profiles.

- Refresh conversation ordering from OpenMinion after a turn completes, and add
  Copy to inline command reports.

- Copy the newest available assistant or tool output and provide Copy output on
  completed tool cards when the runtime supplies content, with reported truncation.

- Connect `/tools status` and `/tools list` through the existing public tool
  reports. Tool activation and deactivation remain unconnected.

- Align first-run managed installations with OpenMinion 0.0.29 and connect
  `/identity`, `/identity verify`, and `/identity reload` to the canonical
  identity owner.

- Keep Settings tabs readable on hover and long output filenames wrapped so
  the preview's Close action stays visible.

- Keep sidebar creation and search controls readable in narrow windows, and
  preserve keyboard-focus outlines inside scrollable Settings panels.

- Fit user-message bubbles to their text, with compact padding and copy/time
  controls below the bubble on hover or keyboard focus.

- Rename conversations from a sidebar right-click menu or the chat title, using
  the existing local names, with keyboard access and focus restoration.

- Explain when the installed runtime cannot provide Identity settings, show a
  direct path to Runtime settings, and hide the unavailable editor and save controls.

- Open Settings sections at the top, style the Identity editor consistently with
  other fields, and keep its agent selection fixed while loading, verifying, or saving.

- Clarify model connection-test charges and Identity settings guidance. Setup
  and profile-save feedback now uses “conversations” consistently with the sidebar.

- Shorten Settings and rename guidance and remove redundant hover help, keeping
  icon hints, keyboard shortcuts, credential instructions, and restart notices.

- Distinguish the installed runtime from daemon-reported metadata in Settings.
  Label the Electron version accurately and remove the outdated version-pin example.

- Search loaded tasks by friendly name or session ID in the sidebar, preserving
  the open chat, drafts and running work while filtering.

- Organize Settings into Profiles, Chat display, and Runtime. Expose the existing
  saved Normal/Quiet preference, keyboard help, and a ⌘ / Ctrl + , shortcut.
  Runtime diagnostics and update controls now live together in Settings.

- Update the managed PyPI runtime baseline to OpenMinion 0.0.29.
- Add command-specific help, fixed installed-runtime `/graph` help, and native `/editor` composition guidance.
- Allow repairing model credentials in Settings after the daemon exits, while
  continuing to reject profile changes when another live process owns the daemon.

- Move Rename and Close task into a compact native task-actions menu so the
  chat header stays focused on the conversation. Existing task behavior is unchanged.

- Keep chat drafts editable during startup, center the conversation on wide
  windows, and show only local screen preview controls until screenshot delivery exists.

- Added explicit PyPI/native runtime source selection while preserving the
  actual source identity of the currently installed runtime.

- Balance the polished OpenMinion mark with compact navigation, quieter header
  actions, consistent small sidebar icons, tighter chat spacing, and a clearer
  composer focus state.

- Show startup progress prominently in chat and enable typing when the daemon
  is ready. Failed connections offer reconnect and settings without losing drafts.

- Add persistent runtime upgrade pause/resume, exact published artifact pins,
  installed-runtime pins and pre-launch candidate discard, with startup and
  preparation enforcement and native same-chat hold/control checks.

- Use compact, consistent sidebar actions for daemon diagnostics, runtime
  updates, reconnection, and Settings, with quieter borders and update grouping.

- Read stable runtime metadata from the OpenMinion repo's public `main` branch;
  metadata PR publication does not force installation or restart active work.
- Add compatible runtime update checks and explicit, verified PyPI staging;
  retain the fixed pin until certified public metadata exists. Interrupted
  candidate launch requires recovery review instead of an automatic downgrade.
- Use Windows Python 3.11 launcher and native `Scripts` paths; Windows native
  lifecycle acceptance remains pending.
- Supervise the public foreground daemon with a child-process handle. Recheck
  canonical roots and PID before stopping; never stop an external or replaced daemon.

- Enable inspected unsigned developer artifacts for macOS, Windows, and Linux,
  using the OpenMinion logo on each platform.

- Refine message actions with smaller copy icons, a square borderless click
  target, and tighter timestamp spacing.

- Show compact message copy icons and local timestamps on hover or keyboard
  focus, with copy confirmation and no conversation layout shift.

- Show a spinner beside each running session, including background chats, until
  the turn finishes. Respect reduced-motion preferences.
- Use Focus's public progress wording instead of raw brain phase labels and
  diagnostic details such as `[act]`. Internal progress stays out of chat.
- Preserve the pending request when returning to a running chat, and ignore
  stale completion events when deciding whether to refresh the conversation.

- Added Copy beneath each user message and assistant reply, with brief success
  or failure feedback. Copy preserves message text and Markdown without role or
  profile labels.

- Added Daemon status and View logs in connection details, with Refresh and Copy.
  Both inspect the app's own runtime through the public CLI, including while
  disconnected. Log snapshots show the latest 200 lines in the conversation.

- Save Desktop chat names in SQLite under `~/.openminion/desktop`, with one-time
  migration from browser storage. Source and packaged launches share a stable
  root; existing Python environments and profiles remain at their recorded
  locations. Schema version checks preserve data across compatible upgrades.

- Connected Focus agent/tool/skill inventories, exact skill details, durable token reports, and Markdown
  conversation export through existing public OpenMinion operations.
- Show daemon progress details and time since the last update during quiet waits.

- Added first-launch agent setup using OpenMinion's provider catalog and setup
  command, with profile import and an explicit echo demo option. Configured
  profiles missing a required model key open Settings for completion.
- Fixed sending to CLI-created conversations by preserving their saved channel
  and target instead of assigning Desktop's new-session identity.

- Connected `/tasks` and `/task` to OpenMinion task inventory, inspection, pause,
  resume, and cancellation through the public CLI. Controls follow core-reported
  actions and preserve canonical agent/session scope; Desktop owns no task state.

- Added Settings for importing Focus/CLI profile JSON, editing agent model
  settings, selecting the default agent, and replacing or removing saved API
  keys. Applying changes preserves conversations and restarts the local daemon.
  Stored keys remain private and running Desktop chats block changes.

- Changed chat input to send with Enter and insert a new line with Shift+Enter.

- Refreshed daemon status when opening connection details so a stopped runtime
  exposes Reconnect while preserving the unsent draft.
- Prevented late cancellation replies from reopening a completed turn or
  changing another task's status.
- Expanded real-runtime GUI checks across task switching, commands, resizing,
  outage recovery, cancellation, provider failures, and recovery.

- Enabled sending directly from the empty workspace: the first message creates
  its task automatically, without requiring a separate New task click.

- Connected text chat and saved sessions to the pinned PyPI runtime through its
  ordinary CLI/API, with delivery acknowledgement, authenticated cancellation,
  and completed-history recovery.
- Labeled new tasks as local drafts until their first message and marked pending
  attachment, artifact, and screen-sending integrations unavailable.
- Added opt-in published-package CLI and production Electron conversation checks.

- Added a Desktop-owned first-run lifecycle that installs pinned
  `openminion==0.0.19` from PyPI, creates an isolated authenticated demo config,
  and uses the ordinary daemon start, status, and stop commands.
- Removed Desktop lifecycle dependence on the former Desktop-specific bootstrap
  and lease contract. Approval, media, and artifact transport remain pending.

- Established Focus/CLI as Desktop's behavior contract and recorded the missing
  shared command integration. Full Focus parity is not implemented yet.
- Removed Desktop-only slash shortcuts for files, screenshots, cancellation,
  closing tasks, and reconnection; their existing GUI controls remain available.
- Stopped treating `/resume` as an alias for the different `/sessions` command.
  Help and model selection now explicitly identify incomplete integration.
- Prevented `/copy` from copying user input or replies hidden by `/clear`.

- Added a keyboard-accessible slash command menu for task navigation, status,
  copying, visible chat clearing, tool activity, context panels, and cancellation.
- Displayed incoming response text and preserved active-turn controls and
  pending approvals when switching tasks within the same app.
- Kept the composer editable during turns for local commands and unsent drafts.

- Kept unsent drafts with their tasks instead of carrying them into another
  task; creating another task starts with an empty composer.
- Showed the submitted message during an active turn and moved the timeline
  to that message when sending, while preserving draft text on rejection.
- Distinguished closed tasks in the sidebar and added full attachment
  tooltips and specific accessible removal labels.

- Fixed sandboxed preload loading so the real app connects its UI handlers
  instead of remaining on the initial Connecting screen.
- Waited for the supervisor's startup result instead of abandoning renderer
  connection checks after ten seconds.
- Added an explicit UI preview command with sample tasks and working controls
  for trying the renderer before daemon integration.
- Made the composer expand with the window and accept local drafts while
  disconnected; removed the inactive folder-import placeholder.
- Added a real Electron startup check to macOS CI covering both preloads,
  disconnected drafting, popovers, and composer resizing.

- Kept long task titles, attachment names, and approval details within the
  workspace at the minimum window size; added visible composer focus and
  persistent popover close controls.
- Preserved conversation reading position while editing a draft and cleared
  the previous conversation when loading another task.
- Distinguished local screenshot preview from inclusion in the next message
  and hid source-selection controls while a preview is active.
- Aligned real-daemon observation tests with reported provider token usage.

- Applied the OpenMinion logo to the packaged macOS app, development Dock icon,
  sidebar, and empty conversation state.
- Simplified the chat workspace with a restrained palette, consistent task
  navigation, an attachment menu, and dismissible context options.
- Made Screenshot a first-class composer action, with screen/window selection,
  a local preview, explicit one-image inclusion, and visible automatic-watch
  status. Documented the direction toward multiple captures and streaming.
- Added Command/Ctrl+Enter to send, an expanding composer, reduced-motion
  support, and clearer connection recovery at smaller window sizes.
- Added the secure Electron shell for the persistent OpenMinion daemon.
- Added local sessions and chat, bounded attachments, tool progress and
  approvals, artifact views, screen or window observation, and guide mode.
- Added package-owned formatting, lint, type, test, build, commit-policy, and
  unsigned macOS packaging checks.
- Added a package-owned public-surface check for required repository files,
  local documentation links, portable paths, and documented npm commands.
- Added hosted actionlint validation for GitHub Actions workflows.
- Aligned the README and public contributor, compatibility, security, support,
  quality, testing, and release guidance with the OpenMinion package family.
- Documented the public PyPI lifecycle boundary and the separate pending chat
  transport boundary.

No signed or notarized desktop release has been published.
