import { useState, type FormEvent } from "react";
import { ArrowRight, LockKeyhole, Mail, ShieldCheck } from "lucide-react";
import { useLocation } from "react-router-dom";
import { useTranslations } from "use-intl";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useApiErrorMessage } from "@/i18n/use-api-error-message";

import { useLogin } from "../hooks";

export function LoginPage() {
	const t = useTranslations("login");
	const getErrorMessage = useApiErrorMessage();
	const location = useLocation();
	const activatedEmail = (
		location.state as { activatedEmail?: string } | null
	)?.activatedEmail;
	const [email, setEmail] = useState(activatedEmail ?? "");
	const [password, setPassword] = useState("");

	const loginMutation = useLogin();

	const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();

		loginMutation.mutate({
			email: email.trim(),
			password,
		});
	};

	const errorMessage = loginMutation.isError
		? getErrorMessage(loginMutation.error, t("failed"))
		: null;

	return (
		<div className='auth-form-shell'>
			<div className='mb-6'>
				<Badge
					variant='outline'
					className='mb-4 gap-1.5 border-primary/20 bg-primary/5 text-[11px] font-medium text-primary'
				>
					<ShieldCheck className='size-3.5' />
					{t("badge")}
				</Badge>

				<h1 className='text-2xl font-semibold tracking-tight sm:text-[28px]'>
					{t("title")}
				</h1>

				<p className='mt-2 text-sm leading-6 text-muted-foreground'>
					{t("subtitle")}
				</p>
			</div>

			<Card className='gap-0 border-border/80 py-0 shadow-[0_18px_50px_-24px_rgba(15,23,42,0.16)]'>
				<CardHeader className='p-6 pb-5'>
					<CardTitle className='text-base'>{t("cardTitle")}</CardTitle>
				</CardHeader>

				<CardContent className='space-y-5 p-6 pt-0'>
					{activatedEmail && (
						<p
							role='status'
							className='rounded-md border border-primary/20 bg-primary/5 px-3 py-2 text-sm text-foreground'
						>
							{t("activated")}
						</p>
					)}

					<form className='space-y-4' onSubmit={handleSubmit}>
						<div className='space-y-2'>
							<Label htmlFor='admin-email'>{t("email")}</Label>

							<div className='relative'>
								<Mail className='absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground' />

								<Input
									id='admin-email'
									type='email'
									autoComplete='email'
									placeholder={t("emailPlaceholder")}
									className='h-10 pl-9'
									value={email}
									onChange={(event) =>
										setEmail(event.target.value)
									}
									disabled={loginMutation.isPending}
									required
								/>
							</div>
						</div>

						<div className='space-y-2'>
							<Label htmlFor='admin-password'>{t("password")}</Label>

							<div className='relative'>
								<LockKeyhole className='absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground' />

								<Input
									id='admin-password'
									type='password'
									autoComplete='current-password'
									placeholder={t("passwordPlaceholder")}
									className='h-10 pl-9'
									value={password}
									onChange={(event) =>
										setPassword(event.target.value)
									}
									disabled={loginMutation.isPending}
									required
								/>
							</div>
						</div>

						{errorMessage && (
							<div
								role='alert'
								className='rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive'
							>
								{errorMessage}
							</div>
						)}

						<Button
							type='submit'
							size='lg'
							className='w-full justify-center'
							disabled={loginMutation.isPending}
						>
							{loginMutation.isPending ? (
								t("submitting")
							) : (
								<>
									{t("submit")}
									<ArrowRight className='size-4' />
								</>
							)}
						</Button>
					</form>

					<div className='rounded-lg border border-primary/15 bg-primary/[0.035] p-3.5'>
						<div className='flex items-start gap-3'>
							<ShieldCheck className='mt-0.5 size-4 shrink-0 text-primary' />

							<div>
								<p className='text-xs font-medium text-foreground'>
									{t("sessionTitle")}
								</p>

								<p className='mt-1 text-[11px] leading-5 text-muted-foreground'>
									{t("auditNotice")}
								</p>
							</div>
						</div>
					</div>
				</CardContent>
			</Card>
		</div>
	);
}
