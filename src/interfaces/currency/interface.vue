<template>
	<v-input
		:model-value="displayValue"
		:placeholder="props.placeholder"
		:disabled="props.disabled"
		:class="{ 'has-error': hasError }"
		inputmode="decimal"
		@update:model-value="updateValue"
		@focus="onFocus"
		@blur="onBlur"
	>
		<template #prepend>
			<span class="currency-symbol">R$</span>
		</template>
		<template #append v-if="hasError">
			<v-icon name="error" class="error-icon" />
		</template>
	</v-input>

	<div v-if="hasError" class="error-message">
		{{ errorMessage }}
	</div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { formatBRLCurrency } from '../../utils/formatters';
import { formatBRLForEditing, parseBRLInput } from '../../utils/currency';

interface Props {
	value?: number | string | null;
	type?: string;
	placeholder?: string;
	disabled?: boolean;
	decimal_places?: number;
	decimalPlaces?: number;
	min_value?: number;
	max_value?: number;
	minValue?: number;
	maxValue?: number;
}

interface Emits {
	(event: 'input', value: number | string | null): void;
}

const props = withDefaults(defineProps<Props>(), {
	value: null,
	type: 'decimal',
	placeholder: '0,00',
	disabled: false,
	decimal_places: undefined,
	decimalPlaces: undefined,
	min_value: undefined,
	max_value: undefined,
	minValue: undefined,
	maxValue: undefined,
});

const emit = defineEmits<Emits>();

const isFocused = ref(false);
const internalValue = ref('');
const errorMessage = ref('');
const hasError = computed(() => errorMessage.value !== '');

const decimalPlaces = computed(() => {
	if (props.type === 'integer' || props.type === 'bigInteger') return 0;
	if (typeof props.decimal_places === 'number') return props.decimal_places;
	if (typeof props.decimalPlaces === 'number') return props.decimalPlaces;
	return 2;
});

const minAllowed = computed(() => props.min_value ?? props.minValue);
const maxAllowed = computed(() => props.max_value ?? props.maxValue);

const keepsTypedText = computed(() => isFocused.value || internalValue.value !== '');

const displayValue = computed(() =>
	keepsTypedText.value ? internalValue.value : formatBRLForEditing(props.value, decimalPlaces.value)
);

const outOfRange = (value: number): string => {
	if (typeof minAllowed.value === 'number' && value < minAllowed.value) {
		return `Valor mínimo: ${formatBRLCurrency(minAllowed.value)}`;
	}
	if (typeof maxAllowed.value === 'number' && value > maxAllowed.value) {
		return `Valor máximo: ${formatBRLCurrency(maxAllowed.value)}`;
	}
	return '';
};

const toEmitted = (value: string): number | string =>
	props.type === 'decimal' ? value : Number(value);

const updateValue = (text: string) => {
	internalValue.value = text;
	const result = parseBRLInput(text, { decimalPlaces: decimalPlaces.value });

	if (!result.ok) {
		errorMessage.value =
			result.reason === 'decimal-places'
				? decimalPlaces.value === 0
					? 'Este campo não aceita centavos.'
					: `Use no máximo ${decimalPlaces.value} casas decimais.`
				: 'Valor inválido. Exemplo: 1.500,50';
		return;
	}

	if (result.value === null) {
		errorMessage.value = '';
		emit('input', null);
		return;
	}

	errorMessage.value = outOfRange(Number(result.value));
	emit('input', toEmitted(result.value));
};

const onFocus = () => {
	isFocused.value = true;
	if (!hasError.value) internalValue.value = formatBRLForEditing(props.value, decimalPlaces.value);
};

const onBlur = () => {
	isFocused.value = false;
	if (hasError.value && parseBRLInput(internalValue.value, { decimalPlaces: decimalPlaces.value }).ok === false) return;
	internalValue.value = '';
	if (!hasError.value && props.value !== null && props.value !== undefined && props.value !== '') {
		errorMessage.value = outOfRange(Number(props.value));
	}
};

watch(
	() => props.value,
	(value) => {
		if (!isFocused.value && value !== null && value !== undefined && value !== '') {
			errorMessage.value = outOfRange(Number(value));
		}
	}
);
</script>

<style scoped>
.has-error {
	border-color: var(--danger) !important;
}

.currency-symbol {
	font-weight: 500;
	color: var(--foreground-subdued);
}

.error-icon {
	color: var(--danger);
}

.error-message {
	color: var(--danger);
	font-size: 12px;
	margin-top: 4px;
}
</style>
