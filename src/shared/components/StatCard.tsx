import type { LucideIcon } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface StatCardProps {
	label: string;
	value: string;
	valueTitle?: string;
	detail?: string;
	icon: LucideIcon;
	iconClassName: string;
	isLoading?: boolean;
}

export function StatCard({
	label,
	value,
	valueTitle,
	detail,
	icon: Icon,
	iconClassName,
	isLoading = false,
}: StatCardProps) {
	return (
		<Card className='py-0 shadow-none'>
			<CardContent className='flex items-start gap-4 p-5'>
				<div
					className={cn(
						"grid size-10 shrink-0 place-items-center rounded-xl",
						iconClassName,
					)}
				>
					<Icon className='size-[18px]' />
				</div>

				<div className='min-w-0'>
					<p className='text-xs text-muted-foreground'>{label}</p>
					<p
						className={cn(
							"mt-1 truncate text-xl font-semibold tracking-tight",
							isLoading && "animate-pulse text-muted-foreground",
						)}
						title={valueTitle ?? value}
					>
						{isLoading ? "—" : value}
					</p>
					{detail ? (
						<p
							className='mt-1 line-clamp-2 text-xs text-muted-foreground'
							title={detail}
						>
							{detail}
						</p>
					) : null}
				</div>
			</CardContent>
		</Card>
	);
}
