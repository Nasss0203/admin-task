const QUEUE_LABELS: Record<string, { label: string; description: string }> = {
	"billing-subscription-expiry": {
		label: "Subscription expiry",
		description: "Reminds owners and downgrades expired plans",
	},
	"google-calendar-sync": {
		label: "Google Calendar sync",
		description: "Syncs connected Google calendars",
	},
	"slack-delivery": {
		label: "Slack notifications",
		description: "Sends notifications to Slack",
	},
	"slack-unfurl": {
		label: "Slack link previews",
		description: "Shows page previews for links posted in Slack",
	},
	"template-thumbnail": {
		label: "Template thumbnails",
		description: "Renders preview images for templates",
	},
};

export function describeQueue(name: string): { label: string; description: string } {
	return QUEUE_LABELS[name] ?? { label: name, description: "" };
}
