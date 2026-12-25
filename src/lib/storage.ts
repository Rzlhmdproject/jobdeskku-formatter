import type {
  AppSettings,
  ApprovalConfig,
  CompanyTemplate,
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
  SETTINGS: "jobdeskku_settings_v1",
};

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

function writeJson<T>(key: string, value: T): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors silently
  }
}

export function loadHistory(): HistoryItem[] {
  return readJson<HistoryItem[]>(KEYS.HISTORY, []);
}

export function saveHistory(items: HistoryItem[]): void {
  writeJson(KEYS.HISTORY, items);
}

export function loadTemplates(): CompanyTemplate[] {
  return readJson<CompanyTemplate[]>(KEYS.TEMPLATES, DEFAULT_TEMPLATES);
}

export function saveTemplates(items: CompanyTemplate[]): void {
  writeJson(KEYS.TEMPLATES, items);
}

export function loadApprovalConfig(): ApprovalConfig {
  return readJson<ApprovalConfig>(KEYS.APPROVAL, DEFAULT_APPROVAL_CONFIG);
}

export function saveApprovalConfig(config: ApprovalConfig): void {
  writeJson(KEYS.APPROVAL, config);
}

export function loadSettings(): AppSettings {
  return readJson<AppSettings>(KEYS.SETTINGS, DEFAULT_SETTINGS);
}

export function saveSettings(settings: AppSettings): void {
  writeJson(KEYS.SETTINGS, settings);
}
