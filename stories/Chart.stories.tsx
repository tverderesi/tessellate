import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fn, userEvent, within, waitFor } from 'storybook/test';
import { Bar, BarChart, CartesianGrid, XAxis } from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../src/shadcn/card';
import { ChartContainer, ChartLegend, ChartLegendContent, ChartTooltip, ChartTooltipContent } from '../src/shadcn/chart';
import { chartArgs, chartConfig, chartData } from '../docs/chart-example.mjs';
import { ShadcnPreview } from './ShadcnPreview';
import '../styles/chart.css';
import './chart-preview.css';

type Series = 'desktop' | 'mobile';
type Args = { series: Series; title: string; showLegend: boolean; onSeriesChange: (series: Series) => void };
const keys: Series[] = ['desktop', 'mobile'];
const totals = Object.fromEntries(keys.map(key => [key, chartData.reduce((sum, row) => sum + row[key], 0)]));
const dateLabel = (value: string) => new Date(value + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

function Demo({ series: initialSeries, title, showLegend, onSeriesChange }: Args) {
  const [series, setSeries] = useState(initialSeries);
  return <div className="ds-chart-example">
    <Card className="py-0 pb-4">
      <CardHeader className="flex flex-col items-stretch border-b p-0! sm:flex-row">
        <div className="flex flex-1 flex-col justify-center gap-1 px-6 pt-4 pb-3 sm:py-0!">
          <CardTitle role="heading" aria-level={2}>{title}</CardTitle>
          <CardDescription>Showing total visitors for April 2024</CardDescription>
        </div>
        <div className="flex" role="group" aria-label="Visitor device">
          {keys.map(key => <button key={key} type="button" aria-pressed={series === key}
            className="ds-chart-series" onClick={() => { setSeries(key); onSeriesChange(key); }}>
            <span>{chartConfig[key].label}</span>
            <strong>{totals[key].toLocaleString('en-US')}</strong>
          </button>)}
        </div>
      </CardHeader>
      <CardContent className="px-2 sm:p-6">
        <ChartContainer config={chartConfig} className="aspect-auto" style={{ height: 250, width: '100%' }}>
          <BarChart accessibilityLayer data={chartData} margin={{ left: 12, right: 12 }} title={chartConfig[series].label + ' visitors'}>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="date" tickLine={false} axisLine={false} tickMargin={8} minTickGap={32} tickFormatter={dateLabel} />
            <ChartTooltip content={<ChartTooltipContent labelFormatter={value => dateLabel(String(value))} />} />
            {showLegend && <ChartLegend content={<ChartLegendContent />} />}
            <Bar dataKey={series} fill={'var(--color-' + series + ')'} isAnimationActive={false}/>
          </BarChart>
        </ChartContainer>
        <details className="ds-chart-data"><summary>View visitor data</summary>
          <table><caption>Daily visitors in April 2024</caption>
            <thead><tr><th scope="col">Date</th><th scope="col">Desktop</th><th scope="col">Mobile</th></tr></thead>
            <tbody>{chartData.map(row => <tr key={row.date}><th scope="row">{dateLabel(row.date)}</th><td>{row.desktop}</td><td>{row.mobile}</td></tr>)}</tbody>
          </table>
        </details>
      </CardContent>
    </Card>
  </div>;
}

const meta = {
  title: 'Components/Chart',
  id: 'components-chart',
  decorators: [(Story, { globals }) => <ShadcnPreview recipe={globals.recipe}><Story /></ShadcnPreview>],
  args: { ...chartArgs, series: 'desktop', onSeriesChange: fn().mockName('onSeriesChange') },
  argTypes: { series: { control: 'radio', options: keys }, title: { control: 'text' },
    showLegend: { control: 'boolean' }, onSeriesChange: { control: false } },
  render: args => <Demo key={args.series} {...args} />,
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

const play: Story['play'] = async ({ args, canvasElement }) => {
  const canvas = within(canvasElement);
  await expect(canvas.getByRole('heading', { name: args.title })).toBeVisible();
  const current = canvas.getByRole('button', { name: new RegExp(chartConfig[args.series].label) });
  await expect(current).toHaveAttribute('aria-pressed', 'true');
  await waitFor(() => expect(canvasElement.querySelectorAll('.recharts-bar-rectangle').length).toBe(chartData.length));
  const other = args.series === 'desktop' ? 'mobile' : 'desktop';
  const button = canvas.getByRole('button', { name: new RegExp(chartConfig[other].label) });
  await userEvent.click(button);
  await waitFor(() => expect(args.onSeriesChange).toHaveBeenCalledWith(other));
  await expect(button).toHaveAttribute('aria-pressed', 'true');
  await userEvent.click(current);
  await expect(current).toHaveAttribute('aria-pressed', 'true');
};

export const Default: Story = { play };
export const MobileWithLegend: Story = { args: { series: 'mobile', showLegend: true }, play };
