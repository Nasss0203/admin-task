import { useTranslations } from "use-intl";

import { Badge } from "@/components/ui/badge";
import {
	Card,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";
import { useFormat } from "@/i18n/use-format";

import type { AdminQueueSnapshot } from "../types";
import { useDescribeQueue } from "../utils/use-queue-label";

const COUNT_COLUMNS = [
	"waiting",
	"active",
	"delayed",
	"failed",
	"completed",
] as const;

export function JobQueuesTable({ queues }: { queues: AdminQueueSnapshot[] }) {
	const t = useTranslations("jobs.queues");
	const format = useFormat();
	const describeQueue = useDescribeQueue();

	return (
		<Card className='gap-0 py-0 shadow-none'>
			<CardHeader className='border-b py-4'>
				<CardTitle>{t("title")}</CardTitle>
				<CardDescription>{t("description")}</CardDescription>
			</CardHeader>

			<div className='overflow-x-auto'>
				<Table>
					<TableHeader>
						<TableRow>
							<TableHead className='min-w-64 pl-6'>{t("columns.queue")}</TableHead>
							<TableHead className='min-w-28'>{t("columns.state")}</TableHead>
							{COUNT_COLUMNS.map((column) => (
								<TableHead key={column} className='min-w-20 text-right last:pr-6'>
									{t(`columns.${column}`)}
								</TableHead>
							))}
						</TableRow>
					</TableHeader>

					<TableBody>
						{queues.map((queue) => {
							const { label, description } = describeQueue(queue.name);

							return (
								<TableRow key={queue.name}>
									<TableCell className='pl-6'>
										<p className='font-medium'>{label}</p>
										<p className='text-xs text-muted-foreground'>
											{description ? `${description} · ` : ""}
											<span className='font-mono'>{queue.name}</span>
										</p>
									</TableCell>
									<TableCell>
										<div className='flex flex-wrap gap-1'>
											{queue.paused ? (
												<Badge variant='destructive'>{t("paused")}</Badge>
											) : (
												<Badge variant='secondary'>{t("active")}</Badge>
											)}
											{queue.schedulers > 0 ? (
												<Badge variant='outline'>{t("repeats")}</Badge>
											) : null}
										</div>
									</TableCell>
									{COUNT_COLUMNS.map((column) => {
										const value = queue.counts[column];

										return (
											<TableCell
												key={column}
												className={`text-right tabular-nums last:pr-6 ${column === "failed" && value > 0 ? "font-medium text-rose-600" : ""}`}
											>
												{format.number(value)}
											</TableCell>
										);
									})}
								</TableRow>
							);
						})}
					</TableBody>
				</Table>
			</div>
		</Card>
	);
}
