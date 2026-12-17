import { getEmDashCollection } from "emdash";

export type Reception = "受付中" | "締切" | "終了";

/** イベントの固定項目（seed/seed.json の events と対応） */
export interface EventFields {
	title: string;
	series?: string;
	/** 管理画面の選択肢（ジャム、リリースなど）。選択肢は後から増えることがある */
	kind?: string;
	lead?: string;
	reception?: Reception | string;
	event_date?: Date | string | null;
	date_undecided?: boolean;
	time_text?: string;
	place?: string;
	fee?: string;
	apply_url?: string;
}

const TZ = "Asia/Tokyo";

function toDate(value: Date | string | null | undefined): Date | null {
	if (!value) return null;
	const d = value instanceof Date ? value : new Date(value);
	return Number.isNaN(d.getTime()) ? null : d;
}

function parts(d: Date) {
	const f = new Intl.DateTimeFormat("ja-JP", {
		timeZone: TZ,
		year: "numeric",
		month: "numeric",
		day: "numeric",
		weekday: "short",
	});
	const map = Object.fromEntries(f.formatToParts(d).map((p) => [p.type, p.value]));
	return {
		y: map.year,
		m: map.month.padStart(2, "0"),
		d: map.day.padStart(2, "0"),
		mNum: map.month,
		dNum: map.day,
		w: map.weekday,
	};
}

/** トップのカード用：2027.01 */
export function formatMonth(data: EventFields): string {
	const d = toDate(data.event_date);
	if (!d) return "";
	const p = parts(d);
	return `${p.y}.${p.m}`;
}

/** 一覧用：2025.11.15（日にち未定なら 2027.01） */
export function formatShort(data: EventFields): string {
	const d = toDate(data.event_date);
	if (!d) return "";
	const p = parts(d);
	return data.date_undecided ? `${p.y}.${p.m}` : `${p.y}.${p.m}.${p.d}`;
}

/** 詳細用：2026年8月28日（金）14:00〜 */
export function formatLong(data: EventFields): string {
	const d = toDate(data.event_date);
	if (!d) return "";
	const p = parts(d);
	if (data.date_undecided) return `${p.y}年${p.mNum}月（日にち未定）`;
	return `${p.y}年${p.mNum}月${p.dNum}日（${p.w}）${data.time_text ?? ""}`;
}

/** <time datetime> 用 */
export function isoDate(data: EventFields): string | undefined {
	const d = toDate(data.event_date);
	if (!d) return undefined;
	const p = parts(d);
	return data.date_undecided ? `${p.y}-${p.m}` : `${p.y}-${p.m}-${p.d}`;
}

/** トップのカード下の「会場・参加費」 */
export function formatMeta(data: EventFields): string {
	const fee = data.fee?.trim();
	const feeText = !fee ? "" : fee === "無料" ? "参加無料" : `参加費 ${fee}`;
	return [data.place?.trim(), feeText].filter(Boolean).join("・");
}


export function ctaLabel(reception: Reception): string {
	if (reception === "受付中") return "参加を申し込む";
	if (reception === "締切") return "受付を終了しました";
	return "このイベントは終了しました";
}

/** 今日（日本時間）の 0 時 */
function startOfToday(): number {
	const p = parts(new Date());
	return new Date(`${p.y}-${p.m}-${p.d}T00:00:00+09:00`).getTime();
}

/** 日にち未定のイベントは、その月の末日まで「これから」に入れる */
function endTime(data: EventFields): number {
	const d = toDate(data.event_date);
	if (!d) return Number.POSITIVE_INFINITY;
	if (!data.date_undecided) return d.getTime();
	const p = parts(d);
	const nextMonth = new Date(Date.UTC(Number(p.y), Number(p.mNum), 1));
	return nextMonth.getTime() - 9 * 60 * 60 * 1000 - 1;
}

/** 開催日（日にち未定なら月末）を過ぎたら「終了」。それまでは管理画面の値（締切／受付中） */
export function receptionOf(data: EventFields): Reception {
	if (endTime(data) < startOfToday()) return "終了";
	return data.reception === "締切" ? "締切" : "受付中";
}

export async function loadEvents() {
	const { entries, cacheHint } = await getEmDashCollection("events", {
		status: "published",
		limit: 200,
	});
	const today = startOfToday();
	const time = (e: (typeof entries)[number]) =>
		toDate((e.data as EventFields).event_date)?.getTime() ?? 0;

	const upcoming = entries
		.filter((e) => endTime(e.data as EventFields) >= today)
		.sort((a, b) => time(a) - time(b));
	const past = entries
		.filter((e) => endTime(e.data as EventFields) < today)
		.sort((a, b) => time(b) - time(a));

	return { upcoming, past, cacheHint };
}
