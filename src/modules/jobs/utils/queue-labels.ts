/** Queues with a translated name and description; other queues show their raw name. */
export const KNOWN_QUEUES = [
	"billing-subscription-expiry",
	"google-calendar-sync",
	"slack-delivery",
	"slack-unfurl",
	"template-thumbnail",
] as const;

export type KnownQueue = (typeof KNOWN_QUEUES)[number];
