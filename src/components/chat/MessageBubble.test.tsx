import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MessageBubble } from '@/components/chat/MessageBubble';
import type { ChatMessage } from '@/types/shhly';

describe('MessageBubble XSS & rendering', () => {
  it('renders HTML/script payloads strictly as plain text', () => {
    const xssPayload = '<script>alert("xss")</script><img src=x onerror=alert(1)>';
    const msg: ChatMessage = {
      id: 'm1',
      client_message_id: 'c1',
      content: xssPayload,
      created_at: new Date().toISOString(),
      sender: {
        public_sender_id: 'u_other',
        display_name: 'Silent Owl',
        avatar_key: 'owl',
      },
      status: 'sent',
    };

    const { container } = render(
      <MessageBubble
        message={msg}
        isOwn={false}
        isGrouped={false}
        nowMs={Date.now()}
      />
    );

    expect(screen.getByText(xssPayload)).toBeInTheDocument();
    expect(container.querySelector('script')).toBeNull();
    expect(container.querySelector('img')).toBeNull();
  });
});
