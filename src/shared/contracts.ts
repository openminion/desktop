import type {
  IdentityProfileView,
  IdentitySaveInput,
  IdentitySettings,
  IdentityValidation,
  IdentityVerifyInput,
} from "./identity.js";
import type {
  ProfileSaveInput,
  ProfileSettings,
  ProfileSetupInput,
  ProfileSetupResult,
  SetupPreset,
} from "./profiles.js";
import type { ReportInput, ReportValue } from "./reports.js";
import type {
  DelegationControlInput,
  DelegationControlValue,
  TaskControlInput,
  TaskControlValue,
} from "./tasks.js";
export type ToolDisplay = "quiet" | "normal" | "verbose";

export type DaemonState =
  | "idle"
  | "probing"
  | "starting"
  | "running"
  | "ready"
  | "degraded"
  | "stopping"
  | "stopped";

export type DaemonStatus = {
  state: DaemonState;
  reachable: boolean;
  daemonVersion: string | null;
  protocol: number | null;
  configId: string | null;
  capabilities: string[];
  errorCode: string | null;
};

export type AppInfo = {
  appName: "OpenMinion";
  desktopVersion: string;
  shellVersion: string;
};

export type ErrorV1 = {
  code: string;
  message: string;
  retryable: boolean;
  retryAfterMs: number | null;
};

export type ClientResult<T> = { ok: true; value: T } | { ok: false; error: ErrorV1 };

export type ProfileSetupApplyResult = ProfileSetupResult & { daemon: DaemonStatus };

export type SessionStatus = "active" | "idle" | "paused" | "stale" | "closed";
export type TurnUsageDisplay = "off" | "total" | "input_output" | "input_output_calls";

export type SessionSummaryV1 = {
  isDraft?: boolean;
  schemaVersion: 1;
  sessionId: string;
  title: string | null;
  status: SessionStatus;
  createdAt: string;
  updatedAt: string;
  activeAgentId: string | null;
  channel?: string | null;
  messageCount?: number | null;
  updatedLabel?: string | null;
  model: { provider: string | null; modelId: string | null };
  projectId: string | null;
  eventCursor: string;
  turnUsageDisplay?: TurnUsageDisplay;
};

export type MessageV1 = {
  schemaVersion: 1;
  id: string;
  sessionId: string;
  role: "user" | "assistant";
  body: string;
  profileName?: string | null;
  usage?: InferenceUsageV1;
  createdAt: string;
};

export type SessionEventFact = string | number | boolean | null | readonly string[];

export type SessionEventV1 = {
  schemaVersion: 1;
  eventType: string;
  cursor: string;
  createdAt: string;
  runId: string | null;
  traceId: string | null;
  state: string | null;
  facts: Record<string, SessionEventFact>;
};

export type TurnStartedV1 = {
  schemaVersion: 1;
  kind: "started";
  draftError?: string;
  requestId: string;
  traceId: string;
  sessionId: string;
};

export type TurnProgressV1 =
  | {
      schemaVersion: 1;
      kind: "progress";
      progressKind: "status";
      sessionId: string;
      traceId: string;
      statusKey: string;
      label: string | null;
      detailText: string | null;
      createdAt: string;
    }
  | {
      schemaVersion: 1;
      kind: "progress";
      progressKind: "text";
      sessionId: string;
      traceId: string;
      text: string;
      createdAt: string;
    };

export type TurnResponseV1 = {
  schemaVersion: 1;
  kind: "response";
  sessionId: string;
  traceId: string;
  finalText: string;
  errors: ErrorV1[];
  usage: InferenceUsageV1;
};

export type InferenceUsageV1 = {
  usageAvailable: boolean;
  inputTokens: number | null;
  outputTokens: number | null;
  totalTokens: number | null;
  llmCalls: number | null;
  durationMs: number | null;
  costUsd: null;
  costSource: "unavailable";
};

export type TurnErrorV1 = {
  schemaVersion: 1;
  kind: "error";
  sessionId: string;
  traceId: string | null;
  error: ErrorV1;
};

export type TurnConnectionV1 = {
  schemaVersion: 1;
  kind: "connection";
  sessionId: string;
  traceId: string;
  state: "disconnected" | "reconnected" | "unavailable";
  error: ErrorV1 | null;
};

export type TurnDoneV1 = {
  schemaVersion: 1;
  kind: "done";
  sessionId: string;
  traceId: string | null;
  outcome: "complete" | "error" | "cancelled";
};

export type ToolProgressV1 = {
  schemaVersion: 1;
  kind: "tool";
  phase: "started" | "completed";
  sessionId: string;
  traceId: string;
  toolName: string;
  callId: string;
  state: string;
  createdAt: string;
  ok: boolean | null;
  durationMs: number | null;
  exitCode: number | null;
  content?: string;
  truncated?: boolean;
};

export type ApprovalDecision = "allow_once" | "deny";
export type ApprovalOutcome = "pending" | "applied" | "denied" | "expired" | "cancelled";

export type ApprovalEventV1 = {
  schemaVersion: 1;
  kind: "approval";
  phase: "requested" | "resolved";
  sessionId: string;
  traceId: string;
  approvalId: string;
  toolName: string;
  consentPreview: string;
  requestedAt: string | null;
  expiresAt: string | null;
  decision: ApprovalDecision | null;
  outcome: ApprovalOutcome;
  resolvedAt: string | null;
};

export type ApprovalDecisionV1 = {
  schemaVersion: 1;
  approvalId: string;
  sessionId: string;
  traceId: string;
  decision: ApprovalDecision;
  outcome: "applied" | "denied";
  resolvedAt: string;
};

export type TurnEventV1 =
  | TurnStartedV1
  | TurnProgressV1
  | TurnResponseV1
  | TurnErrorV1
  | TurnDoneV1
  | TurnConnectionV1
  | ToolProgressV1
  | ApprovalEventV1;

export type SessionListInput = { cursor?: string; limit?: number };
export type SessionCreateInput = {
  agentId?: string;
  title?: string;
  projectId?: string;
};
export type SessionLoadInput = {
  sessionId: string;
  messageAfter?: string;
  messageLimit?: number;
};
export type SessionCloseInput = { sessionId: string; reason?: string };
export type SessionEventsInput = {
  sessionId: string;
  after?: string;
  limit?: number;
};
export type TurnSubmitInput = {
  draftRevision?: string;
  sessionId: string;
  message: string;
  attachmentIds?: string[];
  observation?: { includeCurrentView: true };
};
export type ObservationReasonV1 = "initial" | "user_send" | "change" | "post_action" | "watch";
export type ObservationTriggerV1 = "changes" | "interval";
export type ObservationConfigureInput = {
  sessionId: string;
  instruction: string;
  trigger: ObservationTriggerV1;
};
export type ObservationFrameFactV1 = {
  schemaVersion: 1;
  frameId: string;
  contentHash: string;
  width: number;
  height: number;
  capturedAt: string;
  expiresAt: string;
  previewUrl: string;
  reason: ObservationReasonV1;
  selectedAt: string;
  sentAt: string | null;
  traceId: string | null;
};
export type ObservationCountersV1 = {
  schemaVersion: 1;
  captureFrames: number;
  captureBytes: number;
  selectedFrames: number;
  sentFrames: number;
  uploadedBytes: number;
  skippedUnchanged: number;
  skippedBusy: number;
  replacedPending: number;
  inferencesStarted: number;
  inferencesCompleted: number;
  inferencesFailed: number;
  inferencesCancelled: number;
};
export type ObservationRatesV1 = {
  schemaVersion: 1;
  windowMs: 60000;
  capturedFrames: number;
  inferencesStarted: number;
  sampledAt: string;
};
export type ObservationStatusV1 = {
  schemaVersion: 1;
  sessionId: string | null;
  watchEnabled: boolean;
  trigger: ObservationTriggerV1 | null;
  state:
    | "idle"
    | "ready"
    | "selecting"
    | "uploading"
    | "inferencing"
    | "waiting"
    | "stopping"
    | "failed";
  currentReason: ObservationReasonV1 | null;
  selectedFrame: ObservationFrameFactV1 | null;
  sentFrame: ObservationFrameFactV1 | null;
  counters: ObservationCountersV1;
  rates: ObservationRatesV1;
  usage: InferenceUsageV1;
  lastError: ErrorV1 | null;
  updatedAt: string;
};
export type TurnCancelInput = { sessionId: string; traceId: string };
export type TurnInputQueueStatus =
  | "queued"
  | "reserved"
  | "running"
  | "completed"
  | "cancelled"
  | "failed"
  | "dropped"
  | "steer_deferred";
export type TurnInputQueueEntry = {
  queueId: string;
  sessionId: string;
  agentId: string;
  text: string;
  status: TurnInputQueueStatus;
  statusVersion: number;
  createdAt: string;
  traceId: string | null;
};
export type TurnInputListInput = { sessionId: string };
export type TurnInputEnqueueInput = {
  sessionId: string;
  agentId: string;
  text: string;
};
export type TurnInputDropInput = {
  sessionId: string;
  queueId: string;
  statusVersion: number;
};
export type TurnInputMoveInput = TurnInputDropInput & {
  beforeQueueId?: string;
  afterQueueId?: string;
};
export type TurnInputRunNextInput = TurnCancelInput & {
  agentId: string;
  expectedQueueId: string;
};
export type ApprovalDecisionInput = {
  sessionId: string;
  traceId: string;
  approvalId: string;
  decision: ApprovalDecision;
};
export type MediaPickInput = {
  sessionId: string;
  kind: "image" | "file";
};
export type MediaAttachmentV1 = {
  schemaVersion: 1;
  mediaId: string;
  sessionId: string;
  name: string;
  mimeType:
    | "image/png"
    | "image/jpeg"
    | "image/webp"
    | "application/pdf"
    | "text/plain"
    | "application/json";
  sizeBytes: number;
  kind: "image" | "file";
  turnCompatible: boolean;
  expiresAt: string | null;
  previewUrl?: string;
};
export type MediaPickValue = { attachments: MediaAttachmentV1[] };
export type MediaReleaseInput = { sessionId: string; mediaId: string };
export type MediaReleaseValue = { mediaId: string; released: true };

export type ArtifactKind = "artifact" | "tool_output";
export type ArtifactState = "active" | "detached" | "missing" | "unsupported";
export type ArtifactContentKind = "text" | "json" | "diff" | "unavailable";
export type ArtifactAction = "read" | "detach" | "restore";

export type ArtifactCatalogItemV1 = {
  schemaVersion: 1;
  artifactId: string;
  sessionId: string;
  kind: ArtifactKind;
  displayName: string;
  mimeType: string | null;
  sizeBytes: number | null;
  createdAt: string | null;
  source: "attachment" | "tool";
  state: ArtifactState;
  contentKind: ArtifactContentKind;
  occurrenceCount: number;
  toolName: string | null;
  toolStatus: string | null;
  summary: string | null;
  actions: ArtifactAction[];
};

export type ArtifactContentV1 = {
  schemaVersion: 1;
  artifactId: string;
  sessionId: string;
  contentKind: ArtifactContentKind;
  text: string | null;
  complete: boolean;
  nextCursor: string | null;
};

export type ArtifactListInput = {
  sessionId: string;
  cursor?: string;
  limit?: number;
};
export type ArtifactListValue = {
  artifacts: ArtifactCatalogItemV1[];
  nextCursor: string | null;
  complete: boolean;
};
export type ArtifactReadInput = {
  sessionId: string;
  artifactId: string;
  cursor?: string;
  limitBytes?: number;
};
export type ArtifactDecisionInput = {
  sessionId: string;
  artifactId: string;
};
export type ArtifactDecisionValue = {
  artifactId: string;
  sessionId: string;
  state: "active" | "detached";
  outcome: "applied" | "already_applied";
};

export type FileGrantV1 = {
  schemaVersion: 1;
  grantId: string;
  sessionId: string;
  kind: "file" | "directory";
  displayName: string;
  expiresAt: string;
  canList: boolean;
  canImport: boolean;
};
export type FileGrantEntryV1 = {
  schemaVersion: 1;
  entryId: string;
  grantId: string;
  displayName: string;
  kind: "file" | "directory";
  sizeBytes: number;
  canImport: boolean;
};
export type FilePickInput = { sessionId: string; kind: "file" | "directory" };
export type FilePickValue = { grant: FileGrantV1 | null };
export type FileListInput = {
  sessionId: string;
  grantId: string;
  cursor?: string;
  limit?: number;
};
export type FileListValue = {
  grantId: string;
  entries: FileGrantEntryV1[];
  nextCursor: string | null;
  complete: boolean;
};
export type FileImportInput = {
  sessionId: string;
  grantId: string;
  entryId?: string;
};
export type FileImportValue = {
  grantId: string;
  entryId: string | null;
  attachment: MediaAttachmentV1;
};
export type FileReleaseInput = { sessionId: string; grantId: string };
export type FileReleaseValue = { grantId: string; released: true };

export type SessionListValue = {
  sessions: SessionSummaryV1[];
  nextCursor: string | null;
  hasMore: boolean;
};
export type SessionLoadValue = {
  session: SessionSummaryV1;
  messages: MessageV1[];
  nextMessageCursor: string;
  messagesHasMore: boolean;
};
export type SessionEventsValue = {
  events: SessionEventV1[];
  nextCursor: string;
  hasMore: boolean;
};
export type TurnSubmitValue = {
  requestId: string;
  traceId: string;
  sessionId: string;
};
export type TurnCancellationValue = {
  sessionId: string;
  traceId: string;
  runId: string | null;
  state: "requested" | "already_requested" | "completed" | "failed" | "cancelled";
  terminal: boolean;
};

export type CapturePermissionV1 =
  | "not_determined"
  | "granted"
  | "denied"
  | "restricted"
  | "unknown"
  | "unsupported";

export type CaptureSourceKind = "display" | "window";
export type CapturePublicSourceKind = CaptureSourceKind | "region";

export type CaptureSourcesInput = {
  sessionId: string;
  sourceKind: CaptureSourceKind;
};

export type CaptureCandidateV1 = {
  schemaVersion: 1;
  candidateId: string;
  sourceKind: CaptureSourceKind;
  label: string;
  previewUrl: string;
  previewWidth: number;
  previewHeight: number;
  scaleFactor: number | null;
};

export type CaptureSourcesValue = {
  schemaVersion: 1;
  permission: CapturePermissionV1;
  candidates: CaptureCandidateV1[];
  truncated: boolean;
  expiresAt: string;
};

export type CaptureRegionV1 = {
  xBps: number;
  yBps: number;
  widthBps: number;
  heightBps: number;
};

export type CaptureStartInput = {
  sessionId: string;
  candidateId: string;
  region: CaptureRegionV1 | null;
};

export type CaptureStateReasonV1 =
  | "ready"
  | "user_started"
  | "user_paused"
  | "user_resumed"
  | "user_changed_source"
  | "user_stopped"
  | "permission_required"
  | "permission_denied"
  | "permission_restricted"
  | "permission_unknown"
  | "source_enumeration_failed"
  | "source_timeout"
  | "source_expired"
  | "source_missing"
  | "source_ended"
  | "source_changed"
  | "region_invalid"
  | "display_changed"
  | "screen_locked"
  | "system_suspended"
  | "renderer_lost"
  | "session_changed"
  | "session_closed"
  | "app_quit"
  | "worker_failed"
  | "frame_invalid"
  | "frame_too_large"
  | "worker_timeout"
  | "internal_error"
  | "unsupported";

export type CaptureStateV1 = {
  schemaVersion: 1;
  state:
    | "idle"
    | "selecting"
    | "starting"
    | "observing"
    | "paused"
    | "stopping"
    | "blocked"
    | "failed";
  reason: CaptureStateReasonV1;
  permission: CapturePermissionV1;
  captureId: string | null;
  sessionId: string | null;
  sourceKind: CapturePublicSourceKind | null;
  parentSourceKind: CaptureSourceKind | null;
  sourceLabel: string | null;
  scaleFactor: number | null;
  startedAt: string | null;
  pausedAt: string | null;
  capturedFrames: number;
  droppedFrames: number;
  retainedBytes: number;
  lastFrameAt: string | null;
};

export type CaptureFrameV1 = {
  schemaVersion: 1;
  kind: "frame";
  captureId: string;
  frameId: string;
  sessionId: string;
  sourceKind: CapturePublicSourceKind;
  parentSourceKind: CaptureSourceKind;
  width: number;
  height: number;
  scaleFactor: number | null;
  capturedAt: string;
  expiresAt: string;
  contentHash: string;
  encoding: "image/jpeg";
  sizeBytes: number;
  previewUrl: string;
};

export type CaptureEventV1 =
  | { schemaVersion: 1; kind: "state"; value: CaptureStateV1 }
  | CaptureFrameV1;

export type ChatDraft = { sessionId: string; text: string };

export type ChatName = { sessionId: string; title: string };

export type RuntimePin = {
  source: "pypi" | "binary";
  version: string;
  manifestUrl: string;
  sha256: string;
};

export type RuntimeControlInput =
  | { action: "pause" | "resume" | "discard" | "unpin" | "pin-installed" }
  | { action: "pin"; version: string }
  | { action: "source"; source: "pypi" | "binary" };

export type RuntimeUpdateStatus = {
  source: "pypi" | "binary" | "unmanaged";
  selectedSource: "pypi" | "binary";
  installedVersion: string | null;
  availableVersion: string | null;
  paused: boolean;
  pinnedVersion: string | null;
  phase:
    | "unchecked"
    | "checking"
    | "current"
    | "incompatible"
    | "available"
    | "staging"
    | "pending"
    | "check_failed"
    | "recovery_required"
    | "unmanaged";
};

export type ToolProfileInput = {
  sessionId: string;
  action: "activate" | "deactivate";
  profileId: string;
  targetId?: string;
  taskId?: string;
  targetKind?: string;
  credentialScopes?: string[];
  dependencies?: string[];
  approved?: boolean;
  ttlSeconds?: number;
  reason?: string;
  approvedBy?: string;
  policySource?: string;
};

export type NativeApi = {
  runtime: {
    status(): Promise<RuntimeUpdateStatus>;
    check(): Promise<RuntimeUpdateStatus>;
    stage(): Promise<ClientResult<RuntimeUpdateStatus>>;
    control(input: RuntimeControlInput): Promise<ClientResult<RuntimeUpdateStatus>>;
  };
  drafts: {
    load(): Promise<ClientResult<ChatDraft[]>>;
    save(input: ChatDraft & { clearUnbound?: true }): Promise<ClientResult<string>>;
  };
  chatNames: {
    load(legacyNames: ChatName[]): Promise<ClientResult<ChatName[]>>;
    save(input: { sessionId: string; title: string | null }): Promise<ClientResult<null>>;
  };
  presentation: {
    load(): Promise<ClientResult<{ toolDisplay: ToolDisplay }>>;
    save(input: { toolDisplay: ToolDisplay }): Promise<ClientResult<null>>;
  };
  tools: {
    control(input: ToolProfileInput): Promise<ClientResult<{ text: string }>>;
  };
  reports: {
    read(input: ReportInput): Promise<ClientResult<ReportValue>>;
  };
  tasks: {
    control(input: TaskControlInput): Promise<ClientResult<TaskControlValue>>;
  };
  delegation: {
    control(input: DelegationControlInput): Promise<ClientResult<DelegationControlValue>>;
  };
  profiles: {
    presets(): Promise<ClientResult<SetupPreset[]>>;
    setup(input: ProfileSetupInput): Promise<ClientResult<ProfileSetupApplyResult>>;
    read(): Promise<ClientResult<ProfileSettings>>;
    save(
      input: ProfileSaveInput,
    ): Promise<ClientResult<{ settings: ProfileSettings; daemon: DaemonStatus }>>;
    import(input: {
      revision: string;
    }): Promise<ClientResult<{ settings: ProfileSettings; daemon: DaemonStatus } | null>>;
  };
  identity: {
    read(): Promise<ClientResult<IdentitySettings>>;
    verify(input: IdentityVerifyInput): Promise<ClientResult<IdentityValidation>>;
    save(input: IdentitySaveInput): Promise<ClientResult<IdentityProfileView>>;
    reload(): Promise<ClientResult<IdentitySettings>>;
  };
  app: {
    info(): Promise<AppInfo>;
    copyText(text: string): Promise<ClientResult<null>>;
    openLink(url: string): Promise<ClientResult<null>>;
  };
  daemon: {
    inspect(kind: "status" | "logs"): Promise<ClientResult<{ text: string }>>;
    status(): Promise<DaemonStatus>;
    retry(): Promise<DaemonStatus>;
  };
  sessions: {
    export(input: { sessionId: string }): Promise<ClientResult<{ cancelled: boolean }>>;
    list(input: SessionListInput): Promise<ClientResult<SessionListValue>>;
    create(input: SessionCreateInput): Promise<ClientResult<SessionSummaryV1>>;
    load(input: SessionLoadInput): Promise<ClientResult<SessionLoadValue>>;
    close(input: SessionCloseInput): Promise<ClientResult<SessionSummaryV1>>;
    events(input: SessionEventsInput): Promise<ClientResult<SessionEventsValue>>;
  };
  turns: {
    submit(input: TurnSubmitInput): Promise<ClientResult<TurnSubmitValue>>;
    cancel(input: TurnCancelInput): Promise<ClientResult<TurnCancellationValue>>;
    reconnect(input: TurnCancelInput): Promise<ClientResult<TurnSubmitValue>>;
    listQueue(input: TurnInputListInput): Promise<ClientResult<TurnInputQueueEntry[]>>;
    enqueue(input: TurnInputEnqueueInput): Promise<ClientResult<TurnInputQueueEntry>>;
    drop(input: TurnInputDropInput): Promise<ClientResult<TurnInputQueueEntry>>;
    move(input: TurnInputMoveInput): Promise<ClientResult<TurnInputQueueEntry>>;
    cancelAndRunNext(input: TurnInputRunNextInput): Promise<ClientResult<TurnSubmitValue>>;
    subscribe(listener: (event: TurnEventV1) => void): () => void;
  };
  approvals: {
    decide(input: ApprovalDecisionInput): Promise<ClientResult<ApprovalDecisionV1>>;
  };
  artifacts: {
    list(input: ArtifactListInput): Promise<ClientResult<ArtifactListValue>>;
    read(input: ArtifactReadInput): Promise<ClientResult<ArtifactContentV1>>;
    detach(input: ArtifactDecisionInput): Promise<ClientResult<ArtifactDecisionValue>>;
    restore(input: ArtifactDecisionInput): Promise<ClientResult<ArtifactDecisionValue>>;
  };
  files: {
    pick(input: FilePickInput): Promise<ClientResult<FilePickValue>>;
    list(input: FileListInput): Promise<ClientResult<FileListValue>>;
    import(input: FileImportInput): Promise<ClientResult<FileImportValue>>;
    release(input: FileReleaseInput): Promise<ClientResult<FileReleaseValue>>;
  };
  media: {
    pick(input: MediaPickInput): Promise<ClientResult<MediaPickValue>>;
    release(input: MediaReleaseInput): Promise<ClientResult<MediaReleaseValue>>;
  };
  capture: {
    status(): Promise<ClientResult<CaptureStateV1>>;
    sources(input: CaptureSourcesInput): Promise<ClientResult<CaptureSourcesValue>>;
    start(input: CaptureStartInput): Promise<ClientResult<CaptureStateV1>>;
    pause(): Promise<ClientResult<CaptureStateV1>>;
    resume(): Promise<ClientResult<CaptureStateV1>>;
    stop(): Promise<ClientResult<CaptureStateV1>>;
    subscribe(listener: (event: CaptureEventV1) => void): () => void;
  };
  observation: {
    status(): Promise<ClientResult<ObservationStatusV1>>;
    configure(input: ObservationConfigureInput): Promise<ClientResult<ObservationStatusV1>>;
    stop(): Promise<ClientResult<ObservationStatusV1>>;
    subscribe(listener: (value: ObservationStatusV1) => void): () => void;
  };
};

export const PROTOCOL_SCHEME = "openminion";
export const PROTOCOL_HOST = "app";
export const IPC_CHANNELS = {
  appInfo: "desktop:app:info",
  runtimeStatus: "desktop:runtime:status",
  runtimeCheck: "desktop:runtime:check",
  runtimeStage: "desktop:runtime:stage",
  runtimeControl: "desktop:runtime:control",
  draftsLoad: "desktop:drafts:load",
  draftsSave: "desktop:drafts:save",
  chatNamesLoad: "desktop:chat-names:load",
  chatNamesSave: "desktop:chat-names:save",
  presentationLoad: "desktop:presentation:load",
  presentationSave: "desktop:presentation:save",
  reportsRead: "openminion:reports:read",
  toolsControl: "openminion:tools:control",
  sessionsExport: "openminion:sessions:export",
  tasksControl: "openminion:tasks:control",
  delegationControl: "openminion:delegation:control",
  profilesRead: "openminion:profiles:read",
  profilesPresets: "openminion:profiles:presets",
  profilesSetup: "openminion:profiles:setup",
  profilesSave: "openminion:profiles:save",
  profilesImport: "openminion:profiles:import",
  identityRead: "openminion:identity:read",
  identityVerify: "openminion:identity:verify",
  identitySave: "openminion:identity:save",
  identityReload: "openminion:identity:reload",
  copyText: "openminion:copy-text",
  openLink: "openminion:open-link",
  daemonInspect: "openminion:daemon-inspect",
  daemonStatus: "openminion:daemon-status",
  daemonRetry: "openminion:daemon-retry",
  sessionsList: "openminion:sessions-list",
  sessionsCreate: "openminion:sessions-create",
  sessionsLoad: "openminion:sessions-load",
  sessionsClose: "openminion:sessions-close",
  sessionsEvents: "openminion:sessions-events",
  turnsSubmit: "openminion:turns-submit",
  turnsCancel: "openminion:turns-cancel",
  turnsReconnect: "openminion:turns-reconnect",
  turnsQueueList: "openminion:turns-queue-list",
  turnsQueueEnqueue: "openminion:turns-queue-enqueue",
  turnsQueueDrop: "openminion:turns-queue-drop",
  turnsQueueMove: "openminion:turns-queue-move",
  turnsCancelAndRunNext: "openminion:turns-cancel-and-run-next",
  approvalsDecide: "openminion:approvals-decide",
  artifactsList: "openminion:artifacts-list",
  artifactsRead: "openminion:artifacts-read",
  artifactsDetach: "openminion:artifacts-detach",
  artifactsRestore: "openminion:artifacts-restore",
  filesPick: "openminion:files-pick",
  filesList: "openminion:files-list",
  filesImport: "openminion:files-import",
  filesRelease: "openminion:files-release",
  mediaPick: "openminion:media-pick",
  mediaRelease: "openminion:media-release",
  turnEvent: "openminion:turn-event",
  captureStatus: "openminion:capture-status",
  captureSources: "openminion:capture-sources",
  captureStart: "openminion:capture-start",
  capturePause: "openminion:capture-pause",
  captureResume: "openminion:capture-resume",
  captureStop: "openminion:capture-stop",
  captureEvent: "openminion:capture-event",
  observationStatus: "desktop:observation:status",
  observationConfigure: "desktop:observation:configure",
  observationStop: "desktop:observation:stop",
  observationEvent: "desktop:observation:event",
} as const;
