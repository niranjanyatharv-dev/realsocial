import { MessagesApp } from '../../components/messages/MessagesApp';
import { Suspense } from 'react';

export default function MessagesPage() {
  return (
    <div style={{ width: '100%', maxWidth: '1200px', margin: '0 auto', background: 'var(--bg-main)' }}>
      <Suspense fallback={<div>Loading...</div>}>
        <MessagesApp />
      </Suspense>
    </div>
  );
}
