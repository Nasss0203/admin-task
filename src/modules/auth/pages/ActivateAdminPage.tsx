import { useState, type FormEvent, type ReactNode } from "react";
import { LoaderCircle, LockKeyhole, Mail } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import { useTranslations } from "use-intl";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useApiErrorMessage } from "@/i18n/use-api-error-message";

import { useActivateAdmin, useActivationAccount } from "../hooks";
import {
	findPasswordProblem,
	isInvalidActivationLink,
	type PasswordProblem,
} from "../services/activation";

export function ActivateAdminPage() {
	const t = useTranslations("activation");
	const tCommon = useTranslations("common");
	const getErrorMessage = useApiErrorMessage();
	const [searchParams] = useSearchParams();
	const token = searchParams.get("token") ?? "";
	const account = useActivationAccount(token);

	if (account.data) {
		return <ActivationForm token={token} email={account.data.email} />;
	}

	if (!token || isInvalidActivationLink(account.error)) {
		return (
			<ActivationShell
				title={t("invalidTitle")}
				description={t("invalidDescription")}
			>
				<Button asChild variant='outline' size='lg' className='w-full'>
					<Link to='/login'>{t("backToLogin")}</Link>
				</Button>
			</ActivationShell>
		);
	}

	if (account.isError) {
		return (
			<ActivationShell title={t("checkFailedTitle")}>
				<p role='alert' className='text-sm text-destructive'>
					{getErrorMessage(account.error)}
				</p>
				<Button
					type='button'
					size='lg'
					className='w-full'
					disabled={account.isFetching}
					onClick={() => void account.refetch()}
				>
					{tCommon("tryAgain")}
				</Button>
			</ActivationShell>
		);
	}

	return (
		<div
			role='status'
			className='flex items-center gap-2 text-sm text-muted-foreground'
		>
			<LoaderCircle className='size-4 animate-spin' />
			{t("checking")}
		</div>
	);
}

function ActivationShell({
	title,
	description,
	children,
}: {
	title: string;
	description?: string;
	children: ReactNode;
}) {
	return (
		<div className='auth-form-shell'>
			<div className='mb-6'>
				<h1 className='text-2xl font-semibold tracking-tight sm:text-[28px]'>
					{title}
				</h1>
				{description && (
					<p className='mt-2 text-sm leading-6 text-muted-foreground'>
						{description}
					</p>
				)}
			</div>

			<Card className='gap-0 border-border/80 py-0 shadow-[0_18px_50px_-24px_rgba(15,23,42,0.16)]'>
				<CardContent className='space-y-5 p-6'>{children}</CardContent>
			</Card>
		</div>
	);
}

function ActivationForm({ token, email }: { token: string; email: string }) {
	const t = useTranslations("activation");
	const getErrorMessage = useApiErrorMessage();
	const activateMutation = useActivateAdmin(email);
	const [password, setPassword] = useState("");
	const [confirmation, setConfirmation] = useState("");
	const [passwordProblem, setPasswordProblem] =
		useState<PasswordProblem | null>(null);
	const [isMismatched, setIsMismatched] = useState(false);

	const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();

		const problem = findPasswordProblem(password);
		const mismatched = password !== confirmation;
		setPasswordProblem(problem);
		setIsMismatched(mismatched);

		if (!problem && !mismatched) {
			activateMutation.mutate({ token, password });
		}
	};

	return (
		<ActivationShell title={t("title")} description={t("description")}>
			<form className='space-y-4' onSubmit={handleSubmit}>
				<div className='space-y-2'>
					<Label htmlFor='activation-account'>{t("account")}</Label>
					<div className='relative'>
						<Mail className='absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground' />
						<Input
							id='activation-account'
							autoComplete='username'
							className='h-10 bg-muted/50 pl-9'
							value={email}
							title={email}
							readOnly
						/>
					</div>
				</div>

				<div className='space-y-2'>
					<Label htmlFor='activation-password'>{t("password")}</Label>
					<div className='relative'>
						<LockKeyhole className='absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground' />
						<Input
							id='activation-password'
							type='password'
							autoComplete='new-password'
							className='h-10 pl-9'
							value={password}
							onChange={(event) => {
								setPassword(event.target.value);
								setPasswordProblem(null);
							}}
							aria-invalid={passwordProblem !== null}
							aria-describedby='activation-password-hint'
							disabled={activateMutation.isPending}
							required
						/>
					</div>
					<p
						id='activation-password-hint'
						className={
							passwordProblem
								? "text-xs text-destructive"
								: "text-xs text-muted-foreground"
						}
					>
						{t(passwordProblem ?? "passwordHint")}
					</p>
				</div>

				<div className='space-y-2'>
					<Label htmlFor='activation-confirmation'>
						{t("confirmPassword")}
					</Label>
					<div className='relative'>
						<LockKeyhole className='absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground' />
						<Input
							id='activation-confirmation'
							type='password'
							autoComplete='new-password'
							className='h-10 pl-9'
							value={confirmation}
							onChange={(event) => {
								setConfirmation(event.target.value);
								setIsMismatched(false);
							}}
							aria-invalid={isMismatched}
							aria-describedby={
								isMismatched ? "activation-mismatch" : undefined
							}
							disabled={activateMutation.isPending}
							required
						/>
					</div>
					{isMismatched && (
						<p
							id='activation-mismatch'
							className='text-xs text-destructive'
						>
							{t("passwordMismatch")}
						</p>
					)}
				</div>

				{activateMutation.isError && (
					<div
						role='alert'
						className='rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive'
					>
						{getErrorMessage(activateMutation.error, t("failed"))}
					</div>
				)}

				<Button
					type='submit'
					size='lg'
					className='w-full justify-center'
					disabled={activateMutation.isPending}
				>
					{activateMutation.isPending ? t("submitting") : t("submit")}
				</Button>
			</form>
		</ActivationShell>
	);
}
