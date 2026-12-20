/**
 * Label for a system code (role, meter, visibility…). Known codes are
 * translated; a code without a translation keeps its old display.
 */
export function codeLabel<Code extends string>(
	codes: readonly Code[],
	code: string,
	translate: (code: Code) => string,
	fallback: string = code,
): string {
	return (codes as readonly string[]).includes(code)
		? translate(code as Code)
		: fallback;
}
