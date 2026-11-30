import { useTranslations } from "use-intl";

import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";

import { isAppLocale, localeNames, locales } from "./config";
import { useAppLocale } from "./locale-context";

export function LocaleSwitcher() {
	const t = useTranslations("localeSwitcher");
	const { locale, setLocale } = useAppLocale();

	return (
		<Select
			value={locale}
			onValueChange={(value) => {
				if (isAppLocale(value)) setLocale(value);
			}}
		>
			<SelectTrigger size='sm' className='w-[4.5rem]' aria-label={t("label")}>
				<SelectValue>{locale.toUpperCase()}</SelectValue>
			</SelectTrigger>
			<SelectContent position='popper' align='end'>
				{locales.map((item) => (
					<SelectItem key={item} value={item} lang={item}>
						{localeNames[item]}
					</SelectItem>
				))}
			</SelectContent>
		</Select>
	);
}
