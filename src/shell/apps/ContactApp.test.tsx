// @vitest-environment happy-dom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ContactApp } from './ContactApp';

describe('ContactApp Component', () => {
  let container: HTMLDivElement;

  beforeEach(() => {
    (globalThis as unknown as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;
    container = document.createElement('div');
    document.body.appendChild(container);
  });

  afterEach(() => {
    if (container && container.parentNode) {
      container.parentNode.removeChild(container);
    }
    vi.restoreAllMocks();
  });

  it('handles clipboard rejection gracefully without unhandled promise rejections', async () => {
    const rejectMock = vi.fn().mockRejectedValue(new Error('Clipboard blocked'));
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: rejectMock },
    });

    const root = createRoot(container);
    await act(async () => {
      root.render(<ContactApp />);
    });

    const copyBtn = Array.from(container.querySelectorAll<HTMLButtonElement>('button')).find(
      (b) => b.textContent?.includes('Copy'),
    );
    expect(copyBtn).toBeDefined();

    await act(async () => {
      copyBtn?.click();
      await Promise.resolve();
    });

    expect(rejectMock).toHaveBeenCalledWith('josiah.saji@example.com');
    expect(copyBtn?.textContent).toContain('Copied');

    await act(async () => {
      root.unmount();
    });
  });

  it('prepares inquiry confirmation banner on valid form submission', async () => {
    const root = createRoot(container);
    await act(async () => {
      root.render(<ContactApp />);
    });

    const nameInput = container.querySelector<HTMLInputElement>('#contact-sender-name')!;
    const emailInput = container.querySelector<HTMLInputElement>('#contact-sender-email')!;
    const msgInput = container.querySelector<HTMLTextAreaElement>('#contact-message')!;
    const form = container.querySelector<HTMLFormElement>('form')!;

    await act(async () => {
      const setVal = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!;
      const setTa = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value')!.set!;
      setVal.call(nameInput, 'QA Engineer');
      nameInput.dispatchEvent(new Event('input', { bubbles: true }));
      setVal.call(emailInput, 'qa@example.com');
      emailInput.dispatchEvent(new Event('input', { bubbles: true }));
      setTa.call(msgInput, 'Testing contact form submission');
      msgInput.dispatchEvent(new Event('input', { bubbles: true }));
    });

    await act(async () => {
      form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    });

    expect(container.textContent).toContain('Message Prepared Successfully!');

    await act(async () => {
      root.unmount();
    });
  });
});
