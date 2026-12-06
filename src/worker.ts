// Cloudflare Worker の入口。Astro と予約公開・定期メンテナンス（Cron）を EmDash につなぐ。
// @emdash-cms/cloudflare 1.6.0 のテンプレートのまま。1.7 以降は書き方が変わるので、上げる時はテンプレートに合わせる
import handler, {
	createScheduledHandler,
	EmDashRoom,
	EmDashRoomSite,
	PluginBridge,
} from "@emdash-cms/cloudflare/worker";

export { EmDashRoom, EmDashRoomSite, PluginBridge };

export default {
	...handler,
	scheduled: createScheduledHandler(),
} satisfies ExportedHandler;
