export type ParseBRLResult =
	| { ok: true; value: string | null }
	| { ok: false; reason: 'invalid' | 'decimal-places' };

export interface ParseBRLOptions {
	decimalPlaces?: number;
}

const THOUSANDS = /^\d{1,3}(\.\d{3})+$/;

function splitParts(text: string): { integer: string; fraction: string } | null {
	if (text.includes(',')) {
		const [integer = '', fraction = '', ...rest] = text.split(',');
		if (rest.length > 0) return null;
		if (integer.includes('.') && !THOUSANDS.test(integer)) return null;
		if (!/^\d*$/.test(fraction)) return null;
		return { integer: integer.replace(/\./g, ''), fraction };
	}

	if (text.includes('.')) {
		if (THOUSANDS.test(text)) return { integer: text.replace(/\./g, ''), fraction: '' };
		const [integer = '', fraction = '', ...rest] = text.split('.');
		if (rest.length > 0) return null;
		return { integer, fraction };
	}

	return { integer: text, fraction: '' };
}

/**
 * Reads a value typed the Brazilian way (`1.500,50`, `R$ 12`, `-10,5`) and returns it as a decimal string with
 * exactly `decimalPlaces` digits (`1500.50`), so large values keep their precision. Empty text clears the field.
 * More decimal places than the field keeps is refused, never rounded.
 */
export function parseBRLInput(input: string, { decimalPlaces = 2 }: ParseBRLOptions = {}): ParseBRLResult {
	const compact = input.replace(/R\$/gi, '').replace(/\s/g, '');
	if (compact === '' || compact === '-') return { ok: true, value: null };

	const negative = compact.startsWith('-');
	const unsigned = negative ? compact.slice(1) : compact;
	if (!/^[\d.,]+$/.test(unsigned) || !/\d/.test(unsigned)) return { ok: false, reason: 'invalid' };

	const parts = splitParts(unsigned);
	if (!parts || !/^\d*$/.test(parts.integer)) return { ok: false, reason: 'invalid' };
	if (parts.fraction.length > decimalPlaces) return { ok: false, reason: 'decimal-places' };

	const integer = parts.integer.replace(/^0+(?=\d)/, '') || '0';
	const fraction = parts.fraction.padEnd(decimalPlaces, '0');
	const isZero = /^0+$/.test(integer + fraction);
	const sign = negative && !isZero ? '-' : '';

	return { ok: true, value: decimalPlaces > 0 ? `${sign}${integer}.${fraction}` : `${sign}${integer}` };
}

/** The stored value as the person edits it: `1500.5` → `1.500,50`, without `R$`. Empty when there is no value. */
export function formatBRLForEditing(value: number | string | null | undefined, decimalPlaces = 2): string {
	if (value === null || value === undefined || value === '') return '';
	const number = typeof value === 'number' ? value : Number(value);
	if (Number.isNaN(number)) return '';

	return new Intl.NumberFormat('pt-BR', {
		minimumFractionDigits: decimalPlaces,
		maximumFractionDigits: decimalPlaces,
	}).format(number);
}
