import type {
  AppSettings,
  ApprovalConfig,
  CompanyTemplate,
  DraftState,
  HistoryItem,
} from "@/types/jobdesk";
import {
  DEFAULT_APPROVAL_CONFIG,
  DEFAULT_SETTINGS,
  DEFAULT_TEMPLATES,
} from "@/lib/constants";

const KEYS = {
  HISTORY: "jobdeskku_history_v1",
  TEMPLATES: "jobdeskku_templates_v1",
  APPROVAL: "jobdeskku_approval_v1",
  // Bumped to v4 so stale "Arial" from v1/v2 migrates cleanly to "Arial Narrow"
  SETTINGS: "jobdeskku_settings_v4",
  DRAFT: "jobdeskku_draft_v4",
};

export interface StorageResult {
  ok: boolean;
  error?: string;
}

function isBrowser(): boolean {
  return typeof window !== "undefined";
}

function readJson<T>(key: string, fallback: T): T {
  if (!isBrowser()) return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): StorageResult {
  if (!isBrowser()) return { ok: true };
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return { ok: true };
  } catch {
    return {
      ok: false,
      error:
        "Memori lokal browser penuh. Hapus sebagian riwayat lama atau gunakan logo berukuran lebih kecil.",
    };
  }
}

export function loadHistory(): HistoryItem[] {
  return readJson<HistoryItem[]>(KEYS.HISTORY, []);
}

export function saveHistory(items: HistoryItem[]): StorageResult {
  return writeJson(KEYS.HISTORY, items);
}

export function loadTemplates(): CompanyTemplate[] {
  return readJson<CompanyTemplate[]>(KEYS.TEMPLATES, DEFAULT_TEMPLATES);
}

export function saveTemplates(items: CompanyTemplate[]): StorageResult {
  return writeJson(KEYS.TEMPLATES, items);
}

export function loadApprovalConfig(): ApprovalConfig {
  return readJson<ApprovalConfig>(KEYS.APPROVAL, DEFAULT_APPROVAL_CONFIG);
}

export function saveApprovalConfig(config: ApprovalConfig): StorageResult {
  return writeJson(KEYS.APPROVAL, config);
}

export function loadSettings(): AppSettings {
  const loaded = readJson<Partial<AppSettings>>(KEYS.SETTINGS, {});
  return { ...DEFAULT_SETTINGS, ...loaded };
}

export function saveSettings(settings: AppSettings): StorageResult {
  return writeJson(KEYS.SETTINGS, settings);
}

export function loadDraft(): DraftState | null {
  return readJson<DraftState | null>(KEYS.DRAFT, null);
}

export function saveDraft(draft: DraftState): StorageResult {
  return writeJson(KEYS.DRAFT, draft);
}

export function clearDraft(): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.removeItem(KEYS.DRAFT);
  } catch {
    // ignore
  }
}

export interface BackupPayload {
  version: 4;
  exportedAt: string;
  history: HistoryItem[];
  templates: CompanyTemplate[];
  approval: ApprovalConfig;
  settings: AppSettings;
}

export function buildBackupPayload(): BackupPayload {
  return {
    version: 4,
    exportedAt: new Date().toISOString(),
    history: loadHistory(),
    templates: loadTemplates(),
    approval: loadApprovalConfig(),
    settings: loadSettings(),
  };
}
