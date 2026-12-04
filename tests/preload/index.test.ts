import { beforeEach, describe, expect, it, vi } from "vitest";
import { IPC_CHANNELS } from "../../src/shared/contracts.js";

const { exposeInMainWorld, invoke, on, removeListener } = vi.hoisted(() => ({
  exposeInMainWorld: vi.fn(),
  invoke: vi.fn(),
  on: vi.fn(),
  removeListener: vi.fn(),
}));
vi.mock("electron", () => ({
  contextBridge: { exposeInMainWorld },
  ipcRenderer: { invoke, on, removeListener },
}));

describe("preload surface", () => {
  beforeEach(() => {
    vi.resetModules();
    exposeInMainWorld.mockClear();
    invoke.mockReset();
    on.mockReset();
    removeListener.mockReset();
  });

  it("gets the installed app version from the main process", async () => {
    const info = { appName: "OpenMinion", desktopVersion: "0.0.14", shellVersion: "44.8.0" };
    invoke.mockResolvedValue(info);
    await import("../../src/preload/index.js");
    const api = exposeInMainWorld.mock.calls[0][1];
    expect(await api.app.info()).toEqual(info);
    expect(invoke).toHaveBeenCalledExactlyOnceWith(IPC_CHANNELS.appInfo);
  });

  it("bridges explicit reconnect and only admits typed connection events", async () => {
    await import("../../src/preload/index.js");
    const api = exposeInMainWorld.mock.calls[0][1];
    await api.turns.reconnect({ sessionId: "session-1", traceId: "trace-1" });
    expect(invoke).toHaveBeenCalledExactlyOnceWith(IPC_CHANNELS.turnsReconnect, {
      sessionId: "session-1",
      traceId: "trace-1",
    });
    const listener = vi.fn();
    api.turns.subscribe(listener);
    const receive = on.mock.calls[0][1];
    const event = {
      schemaVersion: 1,
      kind: "connection",
      sessionId: "session-1",
      traceId: "trace-1",
      state: "disconnected",
      error: {
        code: "stream_interrupted",
        message: "Connection interrupted",
        retryable: true,
        retryAfterMs: null,
      },
    };
    receive({}, event);
    receive({}, { ...event, state: "reconnected", error: null });
    receive({}, { ...event, state: "unavailable" });
    expect(listener).toHaveBeenCalledTimes(3);
    for (const invalid of [
      { ...event, state: ["disconnected"] },
      { ...event, state: "done" },
      { ...event, error: null },
      { ...event, state: "reconnected" },
      { ...event, traceId: null },
      { ...event, token: "secret" },
    ])
      receive({}, invalid);
    expect(listener).toHaveBeenCalledTimes(3);
  });

  it("delivers accepted turns with a typed draft cleanup warning without admitting extra fields", async () => {
    await import("../../src/preload/index.js");
    const api = exposeInMainWorld.mock.calls[0][1];
    const listener = vi.fn();
    api.turns.subscribe(listener);
    const receive = on.mock.calls[0][1];
    const event = {
      schemaVersion: 1,
      kind: "started",
      requestId: "request-1",
      traceId: "trace-1",
      sessionId: "session-1",
    };
    receive({}, event);
    const warning = {
      ...event,
      draftError: "Message accepted, but its saved draft could not be cleared. Do not resend it.",
    };
    receive({}, warning);
    expect(listener).toHaveBeenNthCalledWith(1, event);
    expect(listener).toHaveBeenNthCalledWith(2, warning);
    for (const draftError of [undefined, null, 1, [], {}]) receive({}, { ...event, draftError });
    receive({}, { ...warning, token: "must-not-cross" });
    expect(listener).toHaveBeenCalledTimes(2);
  });

  it("delivers supplied tool output and truncation while rejecting malformed or unexpected fields", async () => {
    await import("../../src/preload/index.js");
    const api = exposeInMainWorld.mock.calls[0][1];
    const listener = vi.fn();
    api.turns.subscribe(listener);
    const receive = on.mock.calls[0][1];
    const event = {
      schemaVersion: 1,
      kind: "tool",
      phase: "completed",
      sessionId: "session-1",
      traceId: "trace-1",
      toolName: "exec.run",
      callId: "call-1",
      state: "ok",
      createdAt: "2026-10-06T00:00:00Z",
      ok: true,
      durationMs: 10,
      exitCode: 0,
    };
    for (const optional of [
      {},
      { content: "" },
      { truncated: false },
      { content: "  <script>literal</script>\noutput\n", truncated: true },
    ]) {
      const supplied = { ...event, ...optional };
      receive({}, supplied);
      expect(listener).toHaveBeenLastCalledWith(supplied);
    }
    expect(listener).toHaveBeenCalledTimes(4);
    for (const invalid of [
      { content: null },
      { content: [] },
      { content: 1 },
      { truncated: "true" },
      { truncated: null },
      { content: "output", token: "must-not-cross" },
      { phase: "started", ok: null, durationMs: null, exitCode: null, content: "premature" },
    ])
      receive({}, { ...event, ...invalid });
    expect(listener).toHaveBeenCalledTimes(4);
  });

  it("exposes only the exact typed desktop methods", async () => {
    await import("../../src/preload/index.js");
    expect(exposeInMainWorld).toHaveBeenCalledOnce();
    const [name, api] = exposeInMainWorld.mock.calls[0];
    expect(name).toBe("openminion");
    expect(Object.keys(api)).toEqual([
      "runtime",
      "drafts",
      "chatNames",
      "presentation",
      "tools",
      "reports",
      "tasks",
      "delegation",
      "profiles",
      "identity",
      "app",
      "daemon",
      "sessions",
      "turns",
      "approvals",
      "artifacts",
      "files",
      "media",
      "capture",
      "observation",
    ]);
    expect(Object.keys(api.tools)).toEqual(["control"]);
    await api.tools.control({ sessionId: "session-1", action: "deactivate", profileId: "search" });
    expect(invoke).toHaveBeenCalledWith(IPC_CHANNELS.toolsControl, {
      sessionId: "session-1",
      action: "deactivate",
      profileId: "search",
    });
    expect(Object.keys(api.runtime)).toEqual(["status", "check", "stage", "control"]);
    await api.runtime.status();
    await api.runtime.check();
    await api.runtime.stage();
    await api.runtime.control({ action: "pause" });
    expect(invoke).toHaveBeenCalledWith(IPC_CHANNELS.runtimeStatus);
    expect(invoke).toHaveBeenCalledWith(IPC_CHANNELS.runtimeCheck);
    expect(invoke).toHaveBeenCalledWith(IPC_CHANNELS.runtimeStage);
    expect(invoke).toHaveBeenCalledWith(IPC_CHANNELS.runtimeControl, {
      action: "pause",
    });
    expect(Object.keys(api.drafts)).toEqual(["load", "save"]);
    await api.drafts.load();
    await api.drafts.save({ sessionId: "session-1", text: "Draft" });
    expect(invoke).toHaveBeenCalledWith(IPC_CHANNELS.draftsLoad);
    expect(invoke).toHaveBeenCalledWith(IPC_CHANNELS.draftsSave, {
      sessionId: "session-1",
      text: "Draft",
    });
    expect(Object.keys(api.chatNames)).toEqual(["load", "save"]);
    await api.chatNames.load([]);
    expect(invoke).toHaveBeenCalledWith(IPC_CHANNELS.chatNamesLoad, []);
    await api.chatNames.save({ sessionId: "session-1", title: "Planning" });
    expect(invoke).toHaveBeenCalledWith(IPC_CHANNELS.chatNamesSave, {
      sessionId: "session-1",
      title: "Planning",
    });
    expect(Object.keys(api.presentation)).toEqual(["load", "save"]);
    await api.presentation.load();
    await api.presentation.save({ toolDisplay: "quiet" });
    expect(invoke).toHaveBeenCalledWith(IPC_CHANNELS.presentationLoad);
    expect(invoke).toHaveBeenCalledWith(IPC_CHANNELS.presentationSave, {
      toolDisplay: "quiet",
    });
    expect(Object.keys(api.reports)).toEqual(["read"]);
    await api.reports.read({ kind: "tools" });
    expect(invoke).toHaveBeenCalledWith(IPC_CHANNELS.reportsRead, {
      kind: "tools",
    });
    await api.sessions.export({ sessionId: "session-1" });
    expect(invoke).toHaveBeenCalledWith(IPC_CHANNELS.sessionsExport, {
      sessionId: "session-1",
    });
    invoke.mockClear();
    expect(Object.keys(api.tasks)).toEqual(["control"]);
    await api.tasks.control({ sessionId: "session-1", action: "list" });
    expect(invoke).toHaveBeenCalledWith(IPC_CHANNELS.tasksControl, {
      sessionId: "session-1",
      action: "list",
    });
    await api.tasks.control({
      sessionId: "session-1",
      action: "show",
      taskId: "task-1",
      runsLimit: 20,
    });
    expect(invoke).toHaveBeenCalledWith(IPC_CHANNELS.tasksControl, {
      sessionId: "session-1",
      action: "show",
      taskId: "task-1",
      runsLimit: 20,
    });
    invoke.mockClear();
    expect(Object.keys(api.delegation)).toEqual(["control"]);
    await api.delegation.control({
      sessionId: "session-1",
      action: "inspect",
      taskId: "task-1",
    });
    expect(invoke).toHaveBeenCalledWith(IPC_CHANNELS.delegationControl, {
      sessionId: "session-1",
      action: "inspect",
      taskId: "task-1",
    });
    invoke.mockClear();
    expect(Object.keys(api.profiles)).toEqual(["presets", "setup", "read", "save", "import"]);
    expect(Object.keys(api.identity)).toEqual(["read", "verify", "save", "reload"]);
    expect(Object.keys(api.app)).toEqual(["openLink", "copyText", "info"]);
    expect(Object.keys(api.daemon)).toEqual(["inspect", "status", "retry"]);
    expect(Object.keys(api.sessions)).toEqual([
      "export",
      "list",
      "create",
      "load",
      "close",
      "events",
    ]);
    expect(Object.keys(api.turns)).toEqual([
      "submit",
      "cancel",
      "reconnect",
      "listQueue",
      "enqueue",
      "drop",
      "move",
      "cancelAndRunNext",
      "subscribe",
    ]);
    expect(Object.keys(api.approvals)).toEqual(["decide"]);
    expect(Object.keys(api.artifacts)).toEqual(["list", "read", "detach", "restore"]);
    expect(Object.keys(api.files)).toEqual(["pick", "list", "import", "release"]);
    expect(Object.keys(api.media)).toEqual(["pick", "release"]);
    expect(Object.keys(api.capture)).toEqual([
      "status",
      "sources",
      "start",
      "pause",
      "resume",
      "stop",
      "subscribe",
    ]);
    expect(Object.keys(api.observation)).toEqual(["status", "configure", "stop", "subscribe"]);
    expect(api).not.toHaveProperty("request");
    expect(api).not.toHaveProperty("send");
    expect(api).not.toHaveProperty("invoke");

    await api.profiles.read();
    await api.profiles.presets();
    const setupInput = {
      revision: "a".repeat(64),
      presetId: "minimax",
      model: "MiniMax-M2.7",
      baseUrl: "https://api.minimax.io/v1",
      apiKey: "test-key",
      checkProvider: false,
    };
    await api.profiles.setup(setupInput);
    expect(invoke).toHaveBeenCalledWith(IPC_CHANNELS.profilesPresets);
    expect(invoke).toHaveBeenCalledWith(IPC_CHANNELS.profilesSetup, setupInput);
    await api.profiles.save({ agentId: "writer" });
    await api.profiles.import({ revision: "a".repeat(64) });
    expect(invoke).toHaveBeenCalledWith(IPC_CHANNELS.profilesRead);
    expect(invoke).toHaveBeenCalledWith(IPC_CHANNELS.profilesSave, {
      agentId: "writer",
    });
    expect(invoke).toHaveBeenCalledWith(IPC_CHANNELS.profilesImport, {
      revision: "a".repeat(64),
    });
    await api.identity.read();
    await api.identity.verify({ yaml: "agent_id: ops" });
    await api.identity.save({
      yaml: "agent_id: ops",
      expectedProfileVersion: "v1",
      expectedSourceSha256: "sha1",
    });
    await api.identity.reload();
    expect(invoke).toHaveBeenCalledWith(IPC_CHANNELS.identityRead);
    expect(invoke).toHaveBeenCalledWith(IPC_CHANNELS.identityVerify, { yaml: "agent_id: ops" });
    expect(invoke).toHaveBeenCalledWith(IPC_CHANNELS.identitySave, {
      yaml: "agent_id: ops",
      expectedProfileVersion: "v1",
      expectedSourceSha256: "sha1",
    });
    expect(invoke).toHaveBeenCalledWith(IPC_CHANNELS.identityReload);
    invoke.mockClear();
    invoke.mockResolvedValue({ state: "ready" });
    await api.app.copyText("Local reply");
    expect(invoke).toHaveBeenCalledWith(IPC_CHANNELS.copyText, "Local reply");
    invoke.mockClear();
    await api.daemon.inspect("logs");
    expect(invoke).toHaveBeenCalledWith(IPC_CHANNELS.daemonInspect, "logs");
    invoke.mockClear();
    await api.daemon.status();
    await api.daemon.retry();
    await api.sessions.list({ limit: 10 });
    await api.sessions.create({ title: "Chat" });
    await api.sessions.load({ sessionId: "session-1" });
    await api.sessions.close({ sessionId: "session-1" });
    await api.sessions.events({ sessionId: "session-1" });
    await api.turns.submit({ sessionId: "session-1", message: "Hello" });
    await api.turns.cancel({ sessionId: "session-1", traceId: "trace-1" });
    await api.turns.listQueue({ sessionId: "session-1" });
    await api.turns.enqueue({ sessionId: "session-1", agentId: "writer", text: "Next" });
    await api.turns.drop({ sessionId: "session-1", queueId: "queue-1", statusVersion: 1 });
    await api.turns.move({
      sessionId: "session-1",
      queueId: "queue-2",
      statusVersion: 1,
      beforeQueueId: "queue-1",
    });
    await api.turns.cancelAndRunNext({
      sessionId: "session-1",
      traceId: "trace-1",
      agentId: "writer",
      expectedQueueId: "queue-2",
    });
    await api.approvals.decide({
      sessionId: "session-1",
      traceId: "trace-1",
      approvalId: "approval-1",
      decision: "allow_once",
    });
    await api.artifacts.list({ sessionId: "session-1", limit: 10 });
    await api.artifacts.read({
      sessionId: "session-1",
      artifactId: "a".repeat(48),
      limitBytes: 1024,
    });
    await api.artifacts.detach({
      sessionId: "session-1",
      artifactId: "a".repeat(48),
    });
    await api.artifacts.restore({
      sessionId: "session-1",
      artifactId: "a".repeat(48),
    });
    await api.files.pick({ sessionId: "session-1", kind: "directory" });
    await api.files.list({ sessionId: "session-1", grantId: "g".repeat(48) });
    await api.files.import({
      sessionId: "session-1",
      grantId: "g".repeat(48),
      entryId: "e".repeat(48),
    });
    await api.files.release({
      sessionId: "session-1",
      grantId: "g".repeat(48),
    });
    await api.media.pick({ sessionId: "session-1", kind: "image" });
    await api.media.release({
      sessionId: "session-1",
      mediaId: "a".repeat(48),
    });
    await api.capture.status();
    await api.capture.sources({
      sessionId: "session-1",
      sourceKind: "display",
    });
    await api.capture.start({
      sessionId: "session-1",
      candidateId: "c".repeat(48),
      region: null,
    });
    await api.capture.pause();
    await api.capture.resume();
    await api.capture.stop();
    await api.observation.status();
    await api.observation.configure({
      sessionId: "session-1",
      instruction: "Watch for a completed build",
      trigger: "changes",
    });
    await api.observation.stop();
    expect(invoke).toHaveBeenNthCalledWith(1, IPC_CHANNELS.daemonStatus);
    expect(invoke).toHaveBeenNthCalledWith(2, IPC_CHANNELS.daemonRetry);
    expect(invoke).toHaveBeenNthCalledWith(3, IPC_CHANNELS.sessionsList, {
      limit: 10,
    });
    expect(invoke).toHaveBeenNthCalledWith(8, IPC_CHANNELS.turnsSubmit, {
      sessionId: "session-1",
      message: "Hello",
    });
    expect(invoke).toHaveBeenNthCalledWith(9, IPC_CHANNELS.turnsCancel, {
      sessionId: "session-1",
      traceId: "trace-1",
    });
    expect(invoke).toHaveBeenNthCalledWith(10, IPC_CHANNELS.turnsQueueList, {
      sessionId: "session-1",
    });
    expect(invoke).toHaveBeenNthCalledWith(11, IPC_CHANNELS.turnsQueueEnqueue, {
      sessionId: "session-1",
      agentId: "writer",
      text: "Next",
    });
    expect(invoke).toHaveBeenNthCalledWith(12, IPC_CHANNELS.turnsQueueDrop, {
      sessionId: "session-1",
      queueId: "queue-1",
      statusVersion: 1,
    });
    expect(invoke).toHaveBeenNthCalledWith(13, IPC_CHANNELS.turnsQueueMove, {
      sessionId: "session-1",
      queueId: "queue-2",
      statusVersion: 1,
      beforeQueueId: "queue-1",
    });
    expect(invoke).toHaveBeenNthCalledWith(14, IPC_CHANNELS.turnsCancelAndRunNext, {
      sessionId: "session-1",
      traceId: "trace-1",
      agentId: "writer",
      expectedQueueId: "queue-2",
    });
    expect(invoke).toHaveBeenNthCalledWith(15, IPC_CHANNELS.approvalsDecide, {
      sessionId: "session-1",
      traceId: "trace-1",
      approvalId: "approval-1",
      decision: "allow_once",
    });
    expect(invoke).toHaveBeenNthCalledWith(16, IPC_CHANNELS.artifactsList, {
      sessionId: "session-1",
      limit: 10,
    });
    expect(invoke).toHaveBeenNthCalledWith(17, IPC_CHANNELS.artifactsRead, {
      sessionId: "session-1",
      artifactId: "a".repeat(48),
      limitBytes: 1024,
    });
    expect(invoke).toHaveBeenNthCalledWith(18, IPC_CHANNELS.artifactsDetach, {
      sessionId: "session-1",
      artifactId: "a".repeat(48),
    });
    expect(invoke).toHaveBeenNthCalledWith(19, IPC_CHANNELS.artifactsRestore, {
      sessionId: "session-1",
      artifactId: "a".repeat(48),
    });
    expect(invoke).toHaveBeenNthCalledWith(20, IPC_CHANNELS.filesPick, {
      sessionId: "session-1",
      kind: "directory",
    });
    expect(invoke).toHaveBeenNthCalledWith(21, IPC_CHANNELS.filesList, {
      sessionId: "session-1",
      grantId: "g".repeat(48),
    });
    expect(invoke).toHaveBeenNthCalledWith(22, IPC_CHANNELS.filesImport, {
      sessionId: "session-1",
      grantId: "g".repeat(48),
      entryId: "e".repeat(48),
    });
    expect(invoke).toHaveBeenNthCalledWith(23, IPC_CHANNELS.filesRelease, {
      sessionId: "session-1",
      grantId: "g".repeat(48),
    });
    expect(invoke).toHaveBeenNthCalledWith(24, IPC_CHANNELS.mediaPick, {
      sessionId: "session-1",
      kind: "image",
    });
    expect(invoke).toHaveBeenNthCalledWith(25, IPC_CHANNELS.mediaRelease, {
      sessionId: "session-1",
      mediaId: "a".repeat(48),
    });
    expect(invoke).toHaveBeenNthCalledWith(26, IPC_CHANNELS.captureStatus);
    expect(invoke).toHaveBeenNthCalledWith(27, IPC_CHANNELS.captureSources, {
      sessionId: "session-1",
      sourceKind: "display",
    });
    expect(invoke).toHaveBeenNthCalledWith(28, IPC_CHANNELS.captureStart, {
      sessionId: "session-1",
      candidateId: "c".repeat(48),
      region: null,
    });
    expect(invoke).toHaveBeenNthCalledWith(29, IPC_CHANNELS.capturePause);
    expect(invoke).toHaveBeenNthCalledWith(30, IPC_CHANNELS.captureResume);
    expect(invoke).toHaveBeenNthCalledWith(31, IPC_CHANNELS.captureStop);
    expect(invoke).toHaveBeenNthCalledWith(32, IPC_CHANNELS.observationStatus);
    expect(invoke).toHaveBeenNthCalledWith(33, IPC_CHANNELS.observationConfigure, {
      sessionId: "session-1",
      instruction: "Watch for a completed build",
      trigger: "changes",
    });
    expect(invoke).toHaveBeenNthCalledWith(34, IPC_CHANNELS.observationStop);

    const first = vi.fn();
    const firstUnsubscribe = api.turns.subscribe(first);
    const firstWrapped = on.mock.calls[0][1];
    const second = vi.fn();
    const secondUnsubscribe = api.turns.subscribe(second);
    expect(removeListener).toHaveBeenCalledWith(IPC_CHANNELS.turnEvent, firstWrapped);
    const secondWrapped = on.mock.calls[1][1];
    secondWrapped(
      { sender: "must-not-cross" },
      {
        schemaVersion: 1,
        kind: "started",
        requestId: "request-1",
        traceId: "trace-1",
        sessionId: "session-1",
      },
    );
    expect(second).toHaveBeenCalledWith({
      schemaVersion: 1,
      kind: "started",
      requestId: "request-1",
      traceId: "trace-1",
      sessionId: "session-1",
    });
    secondWrapped(null, {
      schemaVersion: 1,
      kind: "response",
      sessionId: "session-1",
      traceId: "trace-1",
      finalText: "Done",
      errors: [],
      usage: {
        usageAvailable: true,
        inputTokens: 5,
        outputTokens: 3,
        totalTokens: 8,
        llmCalls: 1,
        durationMs: 20,
        costUsd: null,
        costSource: "unavailable",
      },
    });
    expect(second).toHaveBeenCalledTimes(2);
    secondWrapped(null, {
      schemaVersion: 1,
      kind: "response",
      sessionId: "session-1",
      traceId: "trace-1",
      finalText: "No usage",
      errors: [],
      usage: {
        usageAvailable: false,
        inputTokens: null,
        outputTokens: null,
        totalTokens: null,
        llmCalls: null,
        durationMs: null,
        costUsd: null,
        costSource: "unavailable",
      },
    });
    expect(second).toHaveBeenCalledTimes(3);
    secondWrapped(null, {
      schemaVersion: 1,
      kind: "response",
      sessionId: "session-1",
      traceId: "trace-1",
      finalText: "unsafe",
      errors: [],
      usage: {
        usageAvailable: true,
        inputTokens: 5,
        outputTokens: 3,
        totalTokens: 9,
        llmCalls: 1,
        durationMs: 20,
        costUsd: null,
        costSource: "unavailable",
      },
    });
    expect(second).toHaveBeenCalledTimes(3);
    secondWrapped(null, {
      schemaVersion: 1,
      kind: "approval",
      phase: "requested",
      sessionId: "session-1",
      traceId: "trace-1",
      approvalId: "approval-1",
      toolName: "workspace.search",
      consentPreview: 'workspace.search(query="release notes")',
      requestedAt: "2026-08-20T00:00:00Z",
      expiresAt: "2026-08-20T00:01:00Z",
      decision: null,
      outcome: "pending",
      resolvedAt: null,
    });
    expect(second).toHaveBeenCalledTimes(4);
    secondWrapped(null, {
      schemaVersion: 1,
      kind: "approval",
      phase: "resolved",
      sessionId: "session-1",
      traceId: "trace-1",
      approvalId: "approval-1",
      toolName: "workspace.search",
      consentPreview: 'workspace.search(query="release notes")',
      requestedAt: null,
      expiresAt: null,
      decision: null,
      outcome: "expired",
      resolvedAt: "2026-08-20T00:01:00Z",
    });
    expect(second).toHaveBeenCalledTimes(5);
    secondWrapped(null, {
      schemaVersion: 1,
      kind: "started",
      requestId: "request-1",
      traceId: "trace-1",
      sessionId: "session-1",
      token: "must-not-cross",
    });
    expect(second).toHaveBeenCalledTimes(5);
    firstUnsubscribe();
    secondUnsubscribe();
    secondUnsubscribe();
    expect(removeListener).toHaveBeenCalledWith(IPC_CHANNELS.turnEvent, secondWrapped);

    const observationListener = vi.fn();
    const unsubscribeObservation = api.observation.subscribe(observationListener);
    const observationWrapped = on.mock.calls.at(-1)![1];
    const status = observationStatus();
    observationWrapped(null, status);
    expect(observationListener).toHaveBeenCalledWith(status);
    const waitingWithError = {
      ...status,
      lastError: {
        code: "observation_backpressure",
        message: "Observation is waiting for the active turn.",
        retryable: true,
        retryAfterMs: 1000,
      },
    };
    observationWrapped(null, waitingWithError);
    expect(observationListener).toHaveBeenLastCalledWith(waitingWithError);
    observationWrapped(null, {
      ...status,
      lastError: {
        code: "observation_backpressure",
        message: "token=must-not-cross",
        retryable: true,
        retryAfterMs: 1000,
      },
    });
    observationWrapped(null, { ...status, token: "must-not-cross" });
    observationWrapped(null, {
      ...status,
      state: "inferencing",
      sentFrame: null,
    });
    observationWrapped(null, {
      ...status,
      state: "selecting",
      selectedFrame: null,
    });
    observationWrapped(null, {
      ...status,
      state: "stopping",
      selectedFrame: observationFrame(),
    });
    observationWrapped(null, {
      ...status,
      state: "failed",
      lastError: {
        code: "observation_turn_failed",
        message: "Automatic observation turn failed.",
        retryable: false,
        retryAfterMs: null,
      },
    });
    expect(observationListener).toHaveBeenCalledTimes(2);
    unsubscribeObservation();
    unsubscribeObservation();
    expect(removeListener).toHaveBeenCalledWith(IPC_CHANNELS.observationEvent, observationWrapped);
  });
});

function observationStatus() {
  return {
    schemaVersion: 1,
    sessionId: "session-1",
    watchEnabled: true,
    trigger: "changes",
    state: "waiting",
    currentReason: null,
    selectedFrame: null,
    sentFrame: null,
    counters: {
      schemaVersion: 1,
      captureFrames: 1,
      captureBytes: 128,
      selectedFrames: 0,
      sentFrames: 0,
      uploadedBytes: 0,
      skippedUnchanged: 0,
      skippedBusy: 0,
      replacedPending: 0,
      inferencesStarted: 0,
      inferencesCompleted: 0,
      inferencesFailed: 0,
      inferencesCancelled: 0,
    },
    rates: {
      schemaVersion: 1,
      windowMs: 60_000,
      capturedFrames: 1,
      inferencesStarted: 0,
      sampledAt: "2026-08-22T00:00:00Z",
    },
    usage: {
      usageAvailable: false,
      inputTokens: null,
      outputTokens: null,
      totalTokens: null,
      llmCalls: null,
      durationMs: null,
      costUsd: null,
      costSource: "unavailable",
    },
    lastError: null,
    updatedAt: "2026-08-22T00:00:00Z",
  };
}

function observationFrame() {
  const frameId = "a".repeat(48);
  return {
    schemaVersion: 1,
    frameId,
    contentHash: "b".repeat(64),
    width: 1280,
    height: 720,
    capturedAt: "2026-08-22T00:00:00Z",
    expiresAt: "2026-08-22T00:00:05Z",
    previewUrl: `openminion://app/capture/frames/${frameId}`,
    reason: "user_send",
    selectedAt: "2026-08-22T00:00:00Z",
    sentAt: null,
    traceId: null,
  };
}
