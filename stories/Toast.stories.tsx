import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import { Button } from '../src/shadcn/button';
import { ToastProvider, Toaster, useToastManager, type ToastType } from '../src/shadcn/toast';
import { toastArgs } from '../docs/toast-example.mjs';
import { ShadcnPreview } from './ShadcnPreview';
import '../styles/toast.css';

type Args = Omit<typeof toastArgs, 'type'> & {
  type: ToastType;
  action: boolean;
  onAction: () => void;
  onDismiss: () => void;
};

function Trigger({ type, title, description, triggerLabel, action, onAction, onDismiss }: Args) {
  const { add, close } = useToastManager();
  function showToast() {
    const id = add({ title, description, type, timeout: 0, onClose: onDismiss,
      actionProps: action ? { children: 'Undo', onClick: () => { onAction(); close(id); } } : undefined });
  }
  return <Button intent="outline" onClick={showToast}>{triggerLabel}</Button>;
}

const meta = {
  title: 'Components/Toast',
  id: 'components-toast',
  decorators: [(Story, { globals }) => <ShadcnPreview recipe={globals.recipe}><Story /></ShadcnPreview>],
  args: { ...toastArgs, type: 'default', action: false, onAction: fn().mockName('onAction'), onDismiss: fn().mockName('onDismiss') },
  argTypes: {
    type: { control: 'select', options: ['default', 'success', 'info', 'warning', 'error', 'loading'] },
    title: { control: 'text' }, description: { control: 'text' }, triggerLabel: { control: 'text' },
    action: { control: 'boolean' }, onAction: { control: false }, onDismiss: { control: false },
  },
  render: args => <ToastProvider><Trigger {...args} /><Toaster label="Notifications" closeLabel="Dismiss toast" /></ToastProvider>,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<typeof meta>;

const play: Story['play'] = async ({ args, canvasElement }) => {
  const canvas = within(canvasElement);
  const page = within(canvasElement.ownerDocument.body);
  await userEvent.click(canvas.getByRole('button', { name: args.triggerLabel }));
  const toast = await page.findByRole('dialog', { name: args.title });
  await expect(toast).toHaveAttribute('data-type', args.type);
  await expect(toast).toHaveTextContent(args.description);
  await userEvent.keyboard('{F6}');
  const button = within(toast).getByRole('button', { name: args.action ? 'Undo' : 'Dismiss toast' });
  await userEvent.click(button);
  if (args.action) await expect(args.onAction).toHaveBeenCalled();
  await expect(args.onDismiss).toHaveBeenCalled();
};
export const Default: Story = { play };
export const Success: Story = { args: { type: 'success', title: 'Changes saved' }, play };
export const Info: Story = { args: { type: 'info', title: 'New information' }, play };
export const Warning: Story = { args: { type: 'warning', title: 'Check your input' }, play };
export const Error: Story = { args: { type: 'error', title: 'Something went wrong' }, play };
export const Loading: Story = { args: { type: 'loading', title: 'Uploading' }, play };
export const Action: Story = { args: { title: 'Event deleted', action: true }, play };
