// Profile form and write-only credential entry for the local OpenMinion config.
import type { DaemonStatus, NativeApi } from "../shared/contracts.js";
import type {
  IdentityProfileView,
  IdentityRenderView,
  IdentitySettings,
} from "../shared/identity.js";
import {
  type ImageSettings,
  type ProfileSaveInput,
  type ProfileSettings,
  type ProviderCheckStatus,
  type SetupPreset,
  TOOL_CREDENTIALS,
} from "../shared/profiles.js";
import { identitySourceLabel, identityStatusLabel } from "./identity.js";

export function setupResultMessage(providerCheck: ProviderCheckStatus, reachable: boolean): string {
  const confirmation =
    providerCheck === "verified" ? "Connection verified." : "Connection not tested.";
  return reachable
    ? `${confirmation} New conversations use the default agent; existing conversations keep their agent.`
    : `${confirmation} Settings were saved, but OpenMinion could not reconnect. Check the connection details.`;
}

export function mountProfiles(
  api: NativeApi,
  root: Document,
  applied: (status: DaemonStatus) => void,
): { checkSetup(): Promise<void> } | null {
  const dialog = root.getElementById("profile-dialog") as HTMLDialogElement | null;
  if (!dialog || !api.profiles) return null;
  const get = <T extends HTMLElement>(id: string) => root.getElementById(id) as T;
  const open = get<HTMLButtonElement>("show-settings");
  const close = get<HTMLButtonElement>("close-settings");
  const form = get<HTMLFormElement>("profile-form");
  const fields = get<HTMLFieldSetElement>("profile-fields");
  const select = get<HTMLSelectElement>("profile-agent");
  const model = get<HTMLInputElement>("profile-model");
  const imageMode = get<HTMLSelectElement>("profile-image-mode");
  const imageReader = get<HTMLSelectElement>("profile-image-reader");
  const addReader = get<HTMLButtonElement>("profile-reader-add");
  const setupConnection = get<HTMLInputElement>("setup-connection");
  const setupPurpose = get<HTMLSelectElement>("setup-image-purpose");
  let addingReader = false;
  const readerEndpoint = get<HTMLInputElement>("profile-reader-endpoint");
  const readerKey = get<HTMLInputElement>("profile-reader-key");
  const readerRemoveKey = get<HTMLInputElement>("profile-reader-key-remove");
  const readerEdit = get<HTMLFieldSetElement>("profile-reader-edit");
  const selectedReader = () =>
    settings?.agents
      .find((agent) => agent.id === select.value)
      ?.imageModels?.find(
        (route) =>
          route.connectionId === imageSettings().connectionId &&
          route.model === imageSettings().model,
      );
  let readerSelection = "";
  let loadedReaderSelection = "";
  let readerBaseUrl = "";
  const readerEdited = () =>
    !readerEdit.hidden &&
    (readerEndpoint.value !== readerBaseUrl || readerKey.value !== "" || readerRemoveKey.checked);
  const populateReader = () => {
    const route = selectedReader();
    readerEdit.disabled = readerEdit.hidden = route?.isDefault !== false;
    readerSelection = imageReader.value;
    readerBaseUrl = route?.baseUrl ?? "";
    readerEndpoint.value = readerBaseUrl;
    readerKey.value = "";
    readerRemoveKey.checked = false;
    readerKey.disabled = false;
    readerKey.placeholder = route?.keyConfigured
      ? "Set — leave blank to keep"
      : "Not set — enter API key";
  };
  imageReader.addEventListener("change", () => {
    if (readerEdited() && !root.defaultView!.confirm("Discard unsaved reader edits?")) {
      imageReader.value = readerSelection;
      return;
    }
    populateReader();
  });
  readerRemoveKey.addEventListener("change", () => {
    readerKey.disabled = readerRemoveKey.checked;
    readerKey.value = "";
  });
  const imagePurpose = get<HTMLSelectElement>("profile-image-purpose");
  const imageFields = get<HTMLFieldSetElement>("profile-image-reader-fields");
  const imageSettings = (): ImageSettings => {
    const selected = imageReader.selectedOptions[0];
    return {
      mode: imageMode.value as ImageSettings["mode"],
      connectionId: selected?.dataset.connection ?? "",
      model: selected?.dataset.model ?? "",
      purpose: imagePurpose.value as ImageSettings["purpose"],
    };
  };
  imageMode.addEventListener("change", () => {
    imageFields.disabled = imageFields.hidden = imageMode.value !== "separate";
  });
  const endpoint = get<HTMLInputElement>("profile-endpoint");
  const key = get<HTMLInputElement>("profile-key");
  const removeKey = get<HTMLInputElement>("profile-key-remove");
  const makeDefault = get<HTMLInputElement>("profile-default");
  const status = get<HTMLElement>("profile-status");
  const save = get<HTMLButtonElement>("profile-save");
  const importButton = get<HTMLButtonElement>("profile-import");
  const tools = get<HTMLElement>("profile-tools");
  const setupFields = get<HTMLFieldSetElement>("setup-fields");
  const setupAgent = get<HTMLInputElement>("setup-agent");
  const addProfile = get<HTMLButtonElement>("profile-add");
  const cancelAddProfile = get<HTMLButtonElement>("profile-add-cancel");
  const setupProvider = get<HTMLSelectElement>("setup-provider");
  const setupModel = get<HTMLInputElement>("setup-model");
  const setupEndpoint = get<HTMLInputElement>("setup-endpoint");
  const setupKey = get<HTMLInputElement>("setup-key");
  const setupCheck = get<HTMLInputElement>("setup-check-provider");
  const setupImages = get<HTMLInputElement>("setup-supports-images");
  const demo = get<HTMLButtonElement>("setup-demo");
  const identityAgent = get<HTMLSelectElement>("identity-agent");
  const identityYaml = get<HTMLTextAreaElement>("identity-yaml");
  const identityMetadata = get<HTMLElement>("identity-metadata");
  const identitySource = get<HTMLElement>("identity-source");
  const identityVersion = get<HTMLElement>("identity-version");
  const identitySourceStatus = get<HTMLElement>("identity-source-status");
  const identitySidecars = get<HTMLElement>("identity-sidecars");
  const identityGenerated = get<HTMLElement>("identity-generated");
  const identityGeneratedDrift = get<HTMLElement>("identity-generated-drift");
  const identityGeneratedNote = get<HTMLElement>("identity-generated-note");
  const identityEditability = get<HTMLElement>("identity-editability");
  const identityValidation = get<HTMLElement>("identity-validation");
  const identityVerification = get<HTMLElement>("identity-verification");
  const identityIssues = get<HTMLElement>("identity-issues");
  const identityWarnings = get<HTMLElement>("identity-warnings");
  const identityStatus = get<HTMLElement>("identity-status");
  const identityRenderMetadata = get<HTMLElement>("identity-render-metadata");
  const identityRenderPurpose = get<HTMLElement>("identity-render-purpose");
  const identityRenderBudget = get<HTMLElement>("identity-render-budget");
  const identityRenderVersion = get<HTMLElement>("identity-render-version");
  const identityRenderIncluded = get<HTMLElement>("identity-render-included");
  const identityRenderOmitted = get<HTMLElement>("identity-render-omitted");
  const identityRenderWarnings = get<HTMLElement>("identity-render-warnings");
  const identityPreview = get<HTMLTextAreaElement>("identity-preview");
  const identityReload = get<HTMLButtonElement>("identity-reload");
  const identityRuntime = get<HTMLButtonElement>("identity-runtime");
  const identityVerify = get<HTMLButtonElement>("identity-verify");
  const identitySave = get<HTMLButtonElement>("identity-save");
  let returnFocus: HTMLElement = open;
  const sections = ["profiles", "identity", "chat", "runtime"] as const;
  type Section = (typeof sections)[number];
  let pending = false;
  let initialProfilesPending = false;
  let selectedSection: Section = "profiles";
  const selectSection = (selected: Section) => {
    selectedSection = selected;
    for (const section of sections) {
      get<HTMLElement>(`settings-${section}`).hidden = section !== selected;
      const button = get<HTMLButtonElement>(`settings-${section}-button`);
      button.setAttribute("aria-selected", String(section === selected));
      button.tabIndex = section === selected ? 0 : -1;
    }
    root.querySelector(".settings-body")!.scrollTop = 0;
  };
  for (const section of sections) {
    const button = get<HTMLButtonElement>(`settings-${section}-button`);
    button.addEventListener("keydown", (event) => {
      let index = sections.indexOf(section);
      switch (event.key) {
        case "ArrowRight":
          index = (index + 1) % sections.length;
          break;
        case "ArrowLeft":
          index = (index + sections.length - 1) % sections.length;
          break;
        case "Home":
          index = 0;
          break;
        case "End":
          index = sections.length - 1;
          break;
        default:
          return;
      }
      event.preventDefault();
      get<HTMLButtonElement>(`settings-${sections[index]}-button`).focus();
    });
    button.addEventListener("click", () => {
      selectSection(section);
      if (section === "identity" && !initialProfilesPending) void loadIdentity();
    });
  }
  let presets: SetupPreset[] = [];
  const credentials = TOOL_CREDENTIALS.map(([id, label]) => {
    const row = root.createElement("div");
    row.className = "credential-row";
    const title = root.createElement("label");
    title.htmlFor = `credential-${id}`;
    title.textContent = label;
    const input = root.createElement("input");
    input.id = title.htmlFor;
    input.type = "password";
    input.autocomplete = "new-password";
    input.spellcheck = false;
    input.maxLength = 16_384;
    const removeLabel = root.createElement("label");
    removeLabel.className = "settings-checkbox";
    const remove = root.createElement("input");
    remove.type = "checkbox";
    removeLabel.append(remove, root.createTextNode(`Remove saved ${label} key`));
    remove.addEventListener("change", () => {
      input.disabled = remove.checked;
      input.value = "";
    });
    row.append(title, input, removeLabel);
    tools.append(row);
    return { id, input, remove };
  });
  let settings: ProfileSettings | null = null;
  let addingProfile = false;
  let displayedAgent = "";
  let identitySettings: IdentitySettings | null = null;
  let identityPending = false;
  let displayedIdentityAgent = "";
  const identityDrafts = new Map<
    string,
    { yaml: string; profileVersion: string; sourceSha256: string | null }
  >();

  const selectedIdentity = (): IdentityProfileView | undefined =>
    identitySettings?.profiles.find((item) => item.agentId === identityAgent.value);
  const identityDraftChanged = (profile: IdentityProfileView | undefined) =>
    Boolean(profile && identityYaml.value !== (profile.authoredYaml ?? ""));
  const identityDraftIsStale = (profile: IdentityProfileView | undefined) => {
    const draft = profile && identityDrafts.get(profile.agentId);
    return Boolean(
      draft &&
        (draft.profileVersion !== profile.profileVersion ||
          draft.sourceSha256 !== profile.sourceSha256),
    );
  };
  const setIdentityIssues = (issues: string[]) => {
    identityIssues.replaceChildren(
      ...issues.map((issue) => {
        const item = root.createElement("li");
        item.textContent = issue;
        return item;
      }),
    );
    identityIssues.hidden = issues.length === 0;
  };
  const setIdentityWarnings = (warnings: string[]) => {
    identityWarnings.replaceChildren(
      ...warnings.map((warning) => {
        const item = root.createElement("li");
        item.textContent = warning;
        return item;
      }),
    );
    identityWarnings.hidden = warnings.length === 0;
  };
  const showIdentityRender = (render: IdentityRenderView | null, emptyText: string) => {
    identityRenderMetadata.hidden = !render;
    identityPreview.value = render?.text || emptyText;
    if (!render) return;
    identityRenderPurpose.textContent = render.purpose;
    identityRenderBudget.textContent = `${render.budget.usedTokens}/${render.budget.maxTokens} tokens`;
    identityRenderVersion.textContent = render.renderVersion;
    identityRenderIncluded.textContent = render.includedFields.join(", ") || "None";
    identityRenderOmitted.textContent = render.omittedFields.join(", ") || "None";
    identityRenderWarnings.textContent = render.warnings.join("; ") || "None";
  };
  const showIdentityHealth = (profile: IdentityProfileView) => {
    identityMetadata.hidden = false;
    identitySource.textContent = identitySourceLabel(profile.source);
    identityVersion.textContent = `revision ${profile.profileRevision} · ${profile.profileVersion.slice(0, 12)}`;
    identitySourceStatus.textContent = identityStatusLabel(profile.sourceStatus);
    identitySidecars.textContent = identityStatusLabel(profile.generatedStatus);
    identityGenerated.textContent = profile.generatedFiles.join(", ") || "None";
    identityGeneratedDrift.textContent = profile.generatedDriftedFiles.join(", ") || "None";
    identityGeneratedNote.textContent =
      profile.source === "yaml"
        ? profile.sourceStatus === "missing"
          ? "The authoritative YAML source is missing. Restore it before reloading this identity."
          : profile.editable && profile.generatedStatus !== "not_applicable"
            ? "Generated Markdown is a read-only view of this YAML profile. Saving YAML regenerates it."
            : profile.generatedStatus === "not_applicable"
              ? "External YAML is authoritative and read-only in Desktop. Generated Markdown is not managed here."
              : "Inherited YAML is read-only in Desktop. Edit its authoritative source hierarchy in OpenMinion."
        : profile.source === "bundle"
          ? "Bundle Markdown is authoritative and read-only in Desktop."
          : "Generated Markdown is not managed for this identity source.";
    identityEditability.textContent = profile.readOnlyReason ?? "Editable direct YAML";
    identityValidation.textContent = profile.validationOk
      ? profile.validationWarnings.length
        ? "Valid with warnings"
        : "Valid"
      : "Needs attention";
    identityVerification.textContent = profile.verificationOk ? "Verified" : "Needs attention";
    setIdentityIssues([
      ...profile.validationErrors.map((issue) => `Validation: ${issue}`),
      ...profile.verificationIssues.map((issue) => `Verification: ${issue}`),
    ]);
    setIdentityWarnings(profile.validationWarnings);
  };
  const setIdentityPending = (value: boolean) => {
    identityPending = value;
    const profile = selectedIdentity();
    identityAgent.disabled = value;
    identityYaml.disabled = value || !profile?.editable;
    identityReload.disabled = value;
    identityVerify.disabled = value || !identityYaml.value.trim();
    identitySave.disabled =
      value ||
      !profile?.editable ||
      !identityYaml.value.trim() ||
      !identityDraftChanged(profile) ||
      identityDraftIsStale(profile);
  };

  const populateIdentity = () => {
    const profile = selectedIdentity();
    get<HTMLElement>("identity-editor").hidden = !profile;
    identityReload.textContent = profile ? "Discard draft and refresh source" : "Try again";
    if (profile) identityYaml.after(identityStatus);
    else get<HTMLElement>("identity-availability-actions").before(identityStatus);
    if (!profile) {
      identityYaml.value = "";
      identityYaml.disabled = true;
      identityVerify.disabled = true;
      identitySave.disabled = true;
      identityMetadata.hidden = true;
      setIdentityIssues([]);
      setIdentityWarnings([]);
      showIdentityRender(null, "No identity loaded.");
      return;
    }
    displayedIdentityAgent = profile.agentId;
    const draft = identityDrafts.get(profile.agentId);
    const staleDraft = identityDraftIsStale(profile);
    identityStatus.textContent = staleDraft
      ? "Identity changed on disk. Your draft is still here; discard it and refresh the source before saving."
      : draft
        ? "Unvalidated changes."
        : "";
    identityYaml.value = draft?.yaml ?? profile.authoredYaml ?? "";
    showIdentityHealth(profile);
    if (draft) {
      identityValidation.textContent = "Unvalidated draft";
      setIdentityIssues([]);
      setIdentityWarnings([]);
      showIdentityRender(null, "Preview is stale. Validate the current draft to refresh it.");
    } else {
      showIdentityRender(profile.render, "Rendered identity is empty.");
    }
    setIdentityPending(identityPending);
  };
  const loadIdentity = async (discardSelectedDraft = false) => {
    if (identityPending) return;
    if (discardSelectedDraft && identityAgent.value) identityDrafts.delete(identityAgent.value);
    setIdentityPending(true);
    identityRuntime.hidden = true;
    identityStatus.textContent = "Loading identity…";
    try {
      const result = await api.identity.read();
      if (!result.ok) {
        identitySettings = null;
        identityStatus.textContent = result.error.message;
        identityRuntime.hidden = result.error.code !== "runtime_upgrade_required";
        return;
      }
      const selected = identityAgent.value;
      const defaultAgent = settings?.defaultAgent ?? "";
      identitySettings = result.value;
      identityAgent.replaceChildren(
        ...result.value.profiles.map((profile) => {
          const option = root.createElement("option");
          option.value = profile.agentId;
          option.textContent = `${profile.displayName} (${profile.agentId})${
            profile.agentId === defaultAgent ? " · default" : ""
          }`;
          return option;
        }),
      );
      if (result.value.profiles.some((profile) => profile.agentId === selected))
        identityAgent.value = selected;
      else if (result.value.profiles.some((profile) => profile.agentId === defaultAgent))
        identityAgent.value = defaultAgent;
      identityStatus.textContent = result.value.profiles.length
        ? ""
        : "No identity profiles were found for the configured agents.";
    } catch {
      identitySettings = null;
      identityStatus.textContent = "Could not load identity settings.";
    } finally {
      setIdentityPending(false);
      populateIdentity();
    }
  };

  const populateAgent = () => {
    const agent = settings?.agents.find((item) => item.id === select.value);
    if (!agent || !settings) return;
    displayedAgent = agent.id;
    addReader.hidden = agent.provider === "echo";
    model.value = agent.model;
    endpoint.value = agent.baseUrl;
    imageMode.value = agent.imageInput?.mode ?? "off";
    imageFields.disabled = imageFields.hidden = imageMode.value !== "separate";
    imagePurpose.value = agent.imageInput?.purpose ?? "describe";
    const placeholder = root.createElement("option");
    placeholder.value = "";
    placeholder.disabled = true;
    imageReader.replaceChildren(placeholder);
    loadedReaderSelection = "";
    for (const route of agent.imageModels ?? []) {
      if (!route.supported) continue;
      const option = root.createElement("option");
      option.value = JSON.stringify([route.connectionId, route.model]);
      option.textContent = `${route.connectionId} · ${route.model}`;
      option.dataset.connection = route.connectionId;
      option.dataset.model = route.model;
      if (
        route.connectionId === agent.imageInput?.connectionId &&
        route.model === agent.imageInput?.model
      )
        loadedReaderSelection = option.value;
      imageReader.append(option);
    }
    placeholder.textContent =
      imageMode.value === "separate" && !loadedReaderSelection
        ? "Configured reader unavailable — choose an image reader"
        : "Choose an image reader";
    imageReader.value = loadedReaderSelection;
    populateReader();
    key.value = "";
    key.placeholder = agent.keyConfigured ? "Set — leave blank to keep" : "Not set — enter API key";
    removeKey.checked = false;
    model.disabled =
      endpoint.disabled =
      key.disabled =
      removeKey.disabled =
        agent.provider === "echo";
    makeDefault.checked = settings.defaultAgent === agent.id;
    makeDefault.disabled = makeDefault.checked;
    get<HTMLElement>("profile-provider").textContent =
      agent.provider === "echo"
        ? "Echo demo. Import a model profile to use a real provider."
        : `Provider: ${agent.provider}`;
  };
  const populate = (value: ProfileSettings) => {
    const selected = select.value;
    settings = value;
    addingProfile = false;
    addingReader = false;
    renderProfileForm();
    get<HTMLElement>("settings-eyebrow").textContent = value.setupRequired ? "Setup" : "OpenMinion";
    get<HTMLElement>("profile-import-note").hidden = value.setupRequired;
    get<HTMLElement>("profile-intro").textContent = value.setupRequired
      ? "Connect your model to start chatting, or import an existing OpenMinion profile."
      : "Finish running chats before saving. Applying changes restarts OpenMinion.";
    demo.hidden = !value.setupRequired || !value.agents.some((agent) => agent.provider === "echo");
    get<HTMLElement>("settings-title").textContent = value.setupRequired
      ? "Welcome to OpenMinion"
      : "Settings";
    setupKey.value = "";
    select.replaceChildren();
    for (const agent of value.agents) {
      const option = root.createElement("option");
      option.value = agent.id;
      option.textContent = `${agent.name} (${agent.id})${agent.id === value.defaultAgent ? " · default" : ""}`;
      select.append(option);
    }
    select.value = value.agents.some((agent) => agent.id === selected)
      ? selected
      : value.defaultAgent;
    populateAgent();
    for (const field of credentials) {
      field.input.value = "";
      field.input.disabled = false;
      field.remove.checked = false;
      field.input.placeholder = value.credentials.find((item) => item.name === field.id)?.configured
        ? "Set — leave blank to keep"
        : "Not set — enter API key";
    }
  };
  const renderProfileForm = () => {
    const creating = addingProfile || addingReader;
    setupFields.hidden = !settings?.setupRequired && !creating;
    fields.hidden = Boolean(settings?.setupRequired || creating);
    setupAgent.disabled = !addingProfile;
    get<HTMLElement>("setup-agent-fields").hidden = !addingProfile;
    get<HTMLElement>("setup-reader-fields").hidden = !addingReader;
    setupConnection.disabled = !addingReader;
    for (const id of [
      "setup-check-fields",
      "setup-images-fields",
      "setup-check-note",
      "setup-images-note",
    ])
      get<HTMLElement>(id).hidden = addingReader;
    get<HTMLElement>("setup-legend").textContent = addingReader
      ? "Add an image reader"
      : addingProfile
        ? "Add an agent profile"
        : "Set up your first agent";
    addProfile.hidden = !settings || settings.setupRequired || creating;
    cancelAddProfile.hidden = !creating;
    save.textContent = addingReader
      ? "Add reader and apply"
      : addingProfile
        ? "Create and apply"
        : settings?.setupRequired
          ? "Set up and start"
          : "Save and apply";
  };
  const setPending = (value: boolean) => {
    pending = value;
    fields.disabled =
      value || settings === null || settings.setupRequired || addingProfile || addingReader;
    setupFields.disabled =
      value || !(settings?.setupRequired || addingProfile || addingReader) || !presets.length;
    save.disabled =
      value ||
      settings === null ||
      ((settings.setupRequired || addingProfile || addingReader) && !presets.length);
    importButton.disabled = value || settings === null || addingProfile || addingReader;
    addProfile.disabled = addReader.disabled = cancelAddProfile.disabled = value;
    close.disabled = value;
    demo.disabled = value;
  };
  const finish = (value: { settings: ProfileSettings; daemon: DaemonStatus }, message?: string) => {
    populate(value.settings);
    applied(value.daemon);
    status.textContent =
      message ??
      (value.daemon.reachable
        ? "Saved and applied. New conversations use the default agent; existing conversations keep their agent."
        : "Saved, but OpenMinion could not reconnect. Check the connection details.");
  };

  const populatePreset = () => {
    const preset = presets.find((item) => item.id === setupProvider.value);
    if (!preset) return;
    setupModel.value = preset.model;
    setupEndpoint.value = preset.baseUrl;
    setupKey.value = "";
    setupKey.disabled = !preset.requiresKey;
    setupKey.required = preset.requiresKey;
    setupKey.placeholder = preset.requiresKey ? "Enter API key" : "No API key required";
  };
  setupProvider.addEventListener("change", populatePreset);
  const loadPresets = async () => {
    const listed = await api.profiles.presets();
    if (listed.ok) {
      presets = listed.value;
      setupProvider.replaceChildren(
        ...presets.map((preset) => {
          const option = root.createElement("option");
          option.value = preset.id;
          option.textContent = preset.label;
          return option;
        }),
      );
      populatePreset();
    } else status.textContent = listed.error.message;
  };
  const beginSetup = async (reader: boolean) => {
    if (pending || !settings) return;
    addingReader = reader;
    addingProfile = !reader;
    setupAgent.value = "";
    setupConnection.value = "";
    setupKey.value = "";
    setupPurpose.value = imagePurpose.value;
    presets = [];
    renderProfileForm();
    setPending(true);
    status.textContent = "Loading providers…";
    try {
      await loadPresets();
      if (presets.length)
        status.textContent = reader
          ? "Choose a local or remote image-capable model. Image reading is not tested during setup."
          : "";
    } catch {
      status.textContent = "Could not load providers. Cancel and try again.";
    } finally {
      setPending(false);
      (reader ? setupConnection : setupAgent).focus();
    }
  };
  addProfile.addEventListener("click", () => beginSetup(false));
  addReader.addEventListener("click", () => beginSetup(true));
  cancelAddProfile.addEventListener("click", () => {
    const wasReader = addingReader;
    addingReader = false;
    addingProfile = false;
    setupKey.value = "";
    renderProfileForm();
    setPending(false);
    status.textContent = "";
    (wasReader ? addReader : addProfile).focus();
  });
  const show = async (known?: ProfileSettings, section: Section = "profiles") => {
    returnFocus = root.activeElement as HTMLElement;
    selectSection(section);
    dialog.showModal();
    settings = null;
    initialProfilesPending = true;
    setPending(true);
    status.textContent = "Loading profiles…";
    try {
      const result = known ? { ok: true as const, value: known } : await api.profiles.read();
      if (result.ok) {
        populate(result.value);
        status.textContent = "";
        if (result.value.setupRequired) {
          await loadPresets();
        }
      } else status.textContent = result.error.message;
    } catch {
      status.textContent = "Could not load settings. Close and try again.";
    } finally {
      initialProfilesPending = false;
      setPending(false);
      if (selectedSection === "identity") void loadIdentity();
    }
  };
  open.addEventListener("click", () => void show());
  get<HTMLButtonElement>("show-runtime-settings").addEventListener(
    "click",
    () => void show(undefined, "runtime"),
  );
  root.addEventListener("keydown", (event) => {
    if (
      (event.metaKey || event.ctrlKey) &&
      event.key === "," &&
      !root.querySelector("dialog[open]")
    ) {
      event.preventDefault();
      void show();
    }
  });
  const closeSettings = () => {
    if (pending) return;
    if (
      (profileEdited() ||
        setupKey.value ||
        credentials.some((field) => field.input.value || field.remove.checked)) &&
      !root.defaultView!.confirm("Discard unsaved settings changes and close?")
    )
      return;
    dialog.close();
  };
  close.addEventListener("click", closeSettings);
  demo.addEventListener("click", closeSettings);
  dialog.addEventListener("cancel", (event) => {
    event.preventDefault();
    closeSettings();
  });
  dialog.addEventListener("close", () => {
    key.value = "";
    readerKey.value = "";
    setupKey.value = "";
    for (const field of credentials) {
      field.input.value = "";
      field.remove.checked = false;
    }
    returnFocus.focus();
  });
  const profileEdited = () => {
    const agent = settings?.agents.find((item) => item.id === displayedAgent);
    return (
      agent &&
      (model.value !== agent.model ||
        endpoint.value !== agent.baseUrl ||
        key.value !== "" ||
        removeKey.checked ||
        readerEdited() ||
        imageMode.value !== (agent.imageInput?.mode ?? "off") ||
        (imageMode.value === "separate" &&
          (imageReader.value !== loadedReaderSelection ||
            imagePurpose.value !== agent.imageInput?.purpose)) ||
        makeDefault.checked !== (settings?.defaultAgent === agent.id))
    );
  };
  select.addEventListener("change", () => {
    if (
      select.value !== displayedAgent &&
      profileEdited() &&
      !root.defaultView!.confirm("Discard unsaved changes for this agent and switch agents?")
    ) {
      select.value = displayedAgent;
      return;
    }
    populateAgent();
  });
  identityAgent.addEventListener("change", populateIdentity);
  identityYaml.addEventListener("input", () => {
    const profile = selectedIdentity();
    const draft = identityDrafts.get(displayedIdentityAgent);
    const staleDraft = identityDraftIsStale(profile);
    if (profile && (identityDraftChanged(profile) || staleDraft)) {
      identityDrafts.set(displayedIdentityAgent, {
        yaml: identityYaml.value,
        profileVersion: draft?.profileVersion ?? profile.profileVersion,
        sourceSha256: draft?.sourceSha256 ?? profile.sourceSha256,
      });
      identityStatus.textContent = staleDraft
        ? "Identity changed on disk. Your draft is still here; discard it and refresh the source before saving."
        : "Unvalidated changes.";
      identityValidation.textContent = "Unvalidated draft";
      setIdentityIssues([]);
      setIdentityWarnings([]);
      showIdentityRender(null, "Preview is stale. Validate the current draft to refresh it.");
    } else if (profile) {
      identityDrafts.delete(displayedIdentityAgent);
      identityStatus.textContent = "";
      showIdentityHealth(profile);
      showIdentityRender(profile.render, "Rendered identity is empty.");
    }
    setIdentityPending(identityPending);
  });
  identityReload.addEventListener("click", () => void loadIdentity(true));
  identityRuntime.addEventListener("click", () => {
    selectSection("runtime");
    get<HTMLButtonElement>("settings-runtime-button").focus();
  });
  identityVerify.addEventListener("click", async () => {
    if (identityPending || !identityYaml.value.trim()) return;
    setIdentityPending(true);
    identityStatus.textContent = "Validating draft…";
    try {
      const result = await api.identity.verify({ yaml: identityYaml.value });
      if (!result.ok) {
        identityStatus.textContent = result.error.message;
        identityValidation.textContent = "Draft could not be validated";
        setIdentityIssues([]);
        setIdentityWarnings([]);
        showIdentityRender(null, "Draft could not be validated.");
      } else {
        const staleGuidance = identityDraftIsStale(selectedIdentity())
          ? " Source changed on disk; discard draft and refresh source before saving."
          : "";
        identityValidation.textContent = result.value.validationOk
          ? result.value.warnings.length
            ? "Draft valid with warnings"
            : "Draft valid"
          : "Draft needs attention";
        setIdentityIssues(result.value.issues);
        setIdentityWarnings(result.value.warnings);
        identityStatus.textContent = result.value.validationOk
          ? result.value.warnings.length
            ? `Draft is valid with warnings: ${result.value.warnings.join("; ")}${staleGuidance}`
            : `Draft is valid and renderable.${staleGuidance}`
          : `${result.value.issues.join("; ")}${staleGuidance}`;
        showIdentityRender(result.value.render, "Draft is not renderable.");
      }
    } catch {
      identityStatus.textContent = "Could not validate the identity draft.";
      identityValidation.textContent = "Draft could not be validated";
      setIdentityIssues([]);
      setIdentityWarnings([]);
      showIdentityRender(null, "Draft could not be validated.");
    } finally {
      setIdentityPending(false);
    }
  });
  identitySave.addEventListener("click", async () => {
    const profile = selectedIdentity();
    if (!profile || identityPending || !profile.editable) return;
    setIdentityPending(true);
    identityStatus.textContent = "Saving identity…";
    try {
      const result = await api.identity.save({
        yaml: identityYaml.value,
        expectedProfileVersion: profile.profileVersion,
        expectedSourceSha256: profile.sourceSha256 ?? "missing",
      });
      if (!result.ok)
        identityStatus.textContent = `${result.error.message} Your draft is still here. ${
          result.error.retryable ? "Retry, or copy it" : "Copy it"
        } before refreshing the source.`;
      else {
        identityDrafts.delete(result.value.agentId);
        identitySettings = {
          profiles: (identitySettings?.profiles ?? []).map((item) =>
            item.agentId === result.value.agentId ? result.value : item,
          ),
        };
        populateIdentity();
        identityStatus.textContent =
          "Identity saved. Prompt changes apply on the next turn; /identity reload restarts OpenMinion to refresh cached policy and tool constraints.";
      }
    } catch {
      identityStatus.textContent =
        "Could not save identity. Your draft is still here. Retry, or copy it before refreshing the source.";
    } finally {
      setIdentityPending(false);
    }
  });
  removeKey.addEventListener("change", () => {
    key.disabled = removeKey.checked;
    key.value = "";
  });
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!settings || pending) return;
    if (settings.setupRequired || addingProfile || addingReader) {
      if (
        (addingProfile || addingReader) &&
        (profileEdited() ||
          credentials.some((field) => field.input.value || field.remove.checked)) &&
        !root.defaultView!.confirm("Discard unsaved settings edits and continue setup?")
      )
        return;
      setPending(true);
      const checkProvider = !addingReader && setupCheck.checked;
      status.textContent = checkProvider
        ? "Testing the connection with OpenMinion…"
        : "Setting up your agent with OpenMinion…";
      try {
        const result = await api.profiles.setup({
          revision: settings.revision,
          ...(addingReader
            ? {
                agentId: select.value,
                connectionId: setupConnection.value.trim(),
                imagePurpose: setupPurpose.value as "describe" | "text",
              }
            : addingProfile
              ? { agentId: setupAgent.value.trim() }
              : {}),
          presetId: setupProvider.value,
          model: setupModel.value.trim(),
          baseUrl: setupEndpoint.value.trim(),
          apiKey: setupKey.value.trim(),
          checkProvider,
          supportsImages: addingReader || setupImages.checked,
        });
        if (result.ok)
          finish(
            result.value,
            addingReader && result.value.daemon.reachable
              ? "Image reader saved; chat model unchanged. Send a sample image to test reading."
              : setupResultMessage(result.value.providerCheck, result.value.daemon.reachable),
          );
        else status.textContent = result.error.message;
      } catch {
        status.textContent = "Setup could not finish. Reopen Settings to check what was saved.";
      } finally {
        setPending(false);
      }
      return;
    }
    const input: ProfileSaveInput = {
      revision: settings.revision,
      agentId: select.value,
      model: model.value.trim(),
      baseUrl: endpoint.value.trim(),
      makeDefault: makeDefault.checked,
      imageInput: imageSettings(),
      credentials: {},
    };
    if (imageMode.value === "separate" && !readerEdit.hidden) {
      input.reader = {
        connectionId: imageSettings().connectionId,
        baseUrl: readerEndpoint.value.trim(),
      };
      if (readerRemoveKey.checked) input.reader.apiKey = null;
      else if (readerKey.value.trim()) input.reader.apiKey = readerKey.value.trim();
    }
    if (removeKey.checked) input.apiKey = null;
    else if (key.value.trim()) input.apiKey = key.value.trim();
    for (const field of credentials) {
      if (field.remove.checked) input.credentials[field.id] = null;
      else if (field.input.value.trim()) input.credentials[field.id] = field.input.value.trim();
    }
    setPending(true);
    status.textContent = "Saving settings and restarting OpenMinion…";
    try {
      const result = await api.profiles.save(input);
      if (result.ok) finish(result.value);
      else status.textContent = result.error.message;
    } catch {
      status.textContent =
        "Could not apply settings. Close and reopen Settings to check what was saved.";
    } finally {
      setPending(false);
    }
  });
  importButton.addEventListener("click", async () => {
    if (!settings || pending) return;
    setPending(true);
    status.textContent = "Choose an OpenMinion profile JSON file…";
    try {
      const result = await api.profiles.import({ revision: settings.revision });
      if (!result.ok) status.textContent = result.error.message;
      else if (result.value) finish(result.value);
      else status.textContent = "Import cancelled. Settings are unchanged.";
    } catch {
      status.textContent = "Could not import profiles. Check the file and try again.";
    } finally {
      setPending(false);
    }
  });
  return {
    async checkSetup() {
      const result = await api.profiles.read();
      if (!result.ok || dialog.open) return;
      if (result.value.setupRequired) await show(result.value);
      else {
        const agent = result.value.agents.find((item) => item.id === result.value.defaultAgent);
        if (agent && !agent.keyConfigured) {
          const catalog = await api.profiles.presets();
          if (catalog.ok && catalog.value.find((item) => item.id === agent.provider)?.requiresKey) {
            await show(result.value);
            status.textContent = "Add the API key for your default agent before sending a message.";
          }
        }
      }
    },
  };
}
