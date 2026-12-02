// Editable profile fields; stored credentials never cross into the renderer.
export const TOOL_CREDENTIALS = [
  ["BRAVE_API_KEY", "Brave Search"],
  ["SERPAPI_API_KEY", "SerpAPI"],
  ["SERPER_API_KEY", "Serper"],
  ["TAVILY_API_KEY", "Tavily"],
  ["FIRECRAWL_API_KEY", "Firecrawl"],
  ["TINYFISH_API_KEY", "TinyFish"],
] as const;

export type ImageSettings = {
  mode: "off" | "native" | "separate";
  connectionId: string;
  model: string;
  purpose: "describe" | "text";
};

export type AgentProfile = {
  id: string;
  name: string;
  provider: string;
  model: string;
  baseUrl: string;
  keyConfigured: boolean;
  imageInput?: ImageSettings;
  imageModels?: {
    connectionId: string;
    model: string;
    supported: boolean;
    baseUrl?: string;
    keyConfigured?: boolean;
    isDefault?: boolean;
  }[];
};

export type ProfileSettings = {
  setupRequired: boolean;
  revision: string;
  defaultAgent: string;
  agents: AgentProfile[];
  credentials: { name: string; configured: boolean }[];
};

export type SetupPreset = {
  id: string;
  label: string;
  baseUrl: string;
  model: string;
  requiresKey: boolean;
};

export type ProfileSetupInput = {
  revision: string;
  // An existing agent is required when connectionId adds an image reader.
  agentId?: string;
  connectionId?: string;
  imagePurpose?: "describe" | "text";
  presetId: string;
  model: string;
  baseUrl: string;
  apiKey: string;
  checkProvider: boolean;
  supportsImages?: boolean;
};

export type ProviderCheckStatus = "verified" | "not_requested";

export type ProfileSetupResult = {
  settings: ProfileSettings;
  providerCheck: ProviderCheckStatus;
};

export type ProfileSaveInput = {
  revision: string;
  agentId: string;
  model: string;
  baseUrl: string;
  makeDefault: boolean;
  imageInput?: ImageSettings;
  reader?: { connectionId: string; baseUrl: string; apiKey?: string | null };
  // Omitted means keep; null removes the saved value.
  apiKey?: string | null;
  credentials: Record<string, string | null>;
};
