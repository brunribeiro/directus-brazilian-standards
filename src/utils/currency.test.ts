import { describe, expect, it } from 'vitest';
import { formatBRLCurrencyInput, parseBRLCurrency } from './formatters';
import { formatBRLForEditing, parseBRLInput } from './currency';

describe('current currency input (1.6.0)', () => {
	it.fails('reads "1234,5678" as R$ 1.234,57 — today it becomes R$ 123.456,78', () => {
		expect(parseBRLCurrency(formatBRLCurrencyInput('1234,5678'))).toBe(1234.57);
	});

	it.fails('reads "10" as R$ 10,00 — today it becomes R$ 0,10', () => {
		expect(parseBRLCurrency(formatBRLCurrencyInput('10'))).toBe(10);
	});

	it.fails('keeps the minus sign — today -10,50 becomes 10,50', () => {
		expect(parseBRLCurrency(formatBRLCurrencyInput('-10,50'))).toBe(-10.5);
	});
});

describe('parseBRLInput', () => {
	it('reads what a Brazilian person types', () => {
		expect(parseBRLInput('1.500,50')).toEqual({ ok: true, value: '1500.50' });
		expect(parseBRLInput('1500,5')).toEqual({ ok: true, value: '1500.50' });
		expect(parseBRLInput('10')).toEqual({ ok: true, value: '10.00' });
		expect(parseBRLInput('R$ 12,34')).toEqual({ ok: true, value: '12.34' });
		expect(parseBRLInput('1.234.567,89')).toEqual({ ok: true, value: '1234567.89' });
		expect(parseBRLInput('0,05')).toEqual({ ok: true, value: '0.05' });
	});

	it('accepts a lone dot as the decimal separator when it cannot be a thousands separator', () => {
		expect(parseBRLInput('1500.50')).toEqual({ ok: true, value: '1500.50' });
		expect(parseBRLInput('1.5')).toEqual({ ok: true, value: '1.50' });
		expect(parseBRLInput('1.500')).toEqual({ ok: true, value: '1500.00' });
	});

	it('keeps negative values', () => {
		expect(parseBRLInput('-10,50')).toEqual({ ok: true, value: '-10.50' });
		expect(parseBRLInput('- R$ 1.000')).toEqual({ ok: true, value: '-1000.00' });
	});

	it('clears the field when the text is empty', () => {
		expect(parseBRLInput('')).toEqual({ ok: true, value: null });
		expect(parseBRLInput('  R$ ')).toEqual({ ok: true, value: null });
	});

	it('refuses more decimal places than the field keeps, instead of rounding in silence', () => {
		expect(parseBRLInput('1234,5678')).toEqual({ ok: false, reason: 'decimal-places' });
		expect(parseBRLInput('1234,5678', { decimalPlaces: 4 })).toEqual({ ok: true, value: '1234.5678' });
	});

	it('refuses decimals in an integer field', () => {
		expect(parseBRLInput('15', { decimalPlaces: 0 })).toEqual({ ok: true, value: '15' });
		expect(parseBRLInput('15,50', { decimalPlaces: 0 })).toEqual({ ok: false, reason: 'decimal-places' });
	});

	it('refuses what is not a value', () => {
		expect(parseBRLInput('doze')).toEqual({ ok: false, reason: 'invalid' });
		expect(parseBRLInput('1,2,3')).toEqual({ ok: false, reason: 'invalid' });
		expect(parseBRLInput('1.50,00')).toEqual({ ok: false, reason: 'invalid' });
		expect(parseBRLInput('--1')).toEqual({ ok: false, reason: 'invalid' });
	});

	it('does not lose precision on large values', () => {
		expect(parseBRLInput('123.456.789.012,34')).toEqual({ ok: true, value: '123456789012.34' });
	});
});

describe('formatBRLForEditing', () => {
	it('shows the stored value without the currency symbol, which the field already prepends', () => {
		expect(formatBRLForEditing(1500.5)).toBe('1.500,50');
		expect(formatBRLForEditing('1234.5678', 4)).toBe('1.234,5678');
		expect(formatBRLForEditing('-10.5')).toBe('-10,50');
		expect(formatBRLForEditing(15, 0)).toBe('15');
	});

	it('is empty when there is no value', () => {
		expect(formatBRLForEditing(null)).toBe('');
		expect(formatBRLForEditing(undefined)).toBe('');
		expect(formatBRLForEditing('abc')).toBe('');
	});
});
