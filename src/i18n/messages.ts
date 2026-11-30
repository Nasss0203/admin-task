import en from "../../messages/en.json";
import vi from "../../messages/vi.json";

import type { AppLocale } from "./config";

export type AppMessages = typeof en;

export const messages: Record<AppLocale, AppMessages> = { en, vi };
