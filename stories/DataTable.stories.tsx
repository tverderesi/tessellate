import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import { DataTable } from '../src/shadcn/data-table';
import { dataTableArgs, paymentColumns, paymentRows } from '../docs/data-table-example.mjs';
import { ShadcnPreview } from './ShadcnPreview';
import '../styles/data-table.css';

const emptyRows: typeof paymentRows = [];
const getRowId = (row: (typeof paymentRows)[number]) => row.id;
type Args = typeof dataTableArgs & { empty: boolean; onFilterChange: (value: string) => void };

const meta = {
  title: 'Components/Data Table',
  id: 'components-data-table',
  decorators: [(Story, { globals }) => <ShadcnPreview recipe={globals.recipe}><Story /></ShadcnPreview>],
  args: { ...dataTableArgs, empty: false, onFilterChange: fn().mockName('onFilterChange') },
  argTypes: {
    label: { control: 'text' }, filterLabel: { control: 'text' }, placeholder: { control: 'text' },
    emptyText: { control: 'text' }, empty: { control: false }, onFilterChange: { control: false },
    initialPageSize: { control: 'select', options: [2, 3, 5] },
  },
  render: ({ empty, filterLabel, placeholder, initialPageSize, ...args }) =>
    <DataTable key={initialPageSize} {...args} initialPageSize={initialPageSize}
      rows={empty ? emptyRows : paymentRows} columns={paymentColumns} getRowId={getRowId}
      filter={{ columnId: 'email', label: filterLabel, placeholder }} />,
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const table = canvas.getByRole('table', { name: args.label });
    await expect(within(table).getByRole('button', { name: 'Email' })).toBeEnabled();
    const filter = canvas.getByRole('textbox', { name: args.filterLabel });
    await userEvent.clear(filter);
    await userEvent.type(filter, 'ken99');
    await expect(args.onFilterChange).toHaveBeenLastCalledWith('ken99');
    await expect(within(table).getAllByRole('row')).toHaveLength(2);
    await expect(within(table).getByRole('cell', { name: 'ken99@example.com' })).toBeVisible();
    await userEvent.clear(filter);
    filter.blur();
  },
};

export const Paginated: Story = {
  args: { initialPageSize: 2 },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const next = canvas.getByRole('button', { name: 'Next' });
    const previous = canvas.getByRole('button', { name: 'Previous' });
    await expect(previous).toBeDisabled();
    next.focus();
    await userEvent.keyboard('{Enter}');
    await expect(previous).toBeEnabled();
    await userEvent.click(previous);
    await expect(previous).toBeDisabled();
  },
};

export const Empty: Story = {
  args: { empty: true },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('status')).toHaveTextContent(args.emptyText);
    await expect(canvas.getByRole('button', { name: 'Next' })).toBeDisabled();
  },
};
