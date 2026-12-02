import { defineInterface } from '@directus/extensions-sdk';
import InterfaceComponent from './interface.vue';

export default defineInterface({
	id: 'brazilian-currency',
	name: 'Brazilian Currency',
	description: 'With formatting (R$ 1.234,56)',
	icon: 'attach_money',
	component: InterfaceComponent,
	types: ['decimal', 'float', 'integer'],
	group: 'standard',
	options: [
		{
			field: 'placeholder',
			name: 'Placeholder',
			type: 'string',
			meta: {
				width: 'half',
				interface: 'input',
			},
			schema: {
				default_value: '0,00',
			},
		},
		{
			field: 'decimal_places',
			name: 'Decimal Places',
			type: 'integer',
			meta: {
				width: 'half',
				interface: 'input',
				options: { min: 0, max: 10 },
				note: 'Use the scale of the field (2 for decimal(10,2)). Integer fields always use 0.',
			},
			schema: {
				default_value: 2,
			},
		},
		{
			field: 'disabled',
			name: 'Disabled',
			type: 'boolean',
			meta: {
				width: 'half',
				interface: 'boolean',
			},
			schema: {
				default_value: false,
			},
		},
		{
			field: 'min_value',
			name: 'Minimum Value',
			type: 'decimal',
			meta: {
				width: 'half',
				interface: 'input',
				note: 'Minimum allowed value in BRL',
			},
		},
		{
			field: 'max_value',
			name: 'Maximum Value',
			type: 'decimal',
			meta: {
				width: 'half',
				interface: 'input',
				note: 'Maximum allowed value in BRL',
			},
		},
	],
});
