import { useState } from 'react';

export function useFeedback() {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [severity, setSeverity] = useState<'success' | 'error'>('success');

  const showSuccess = (text: string) => {
    setSeverity('success');
    setMessage(text);
    setOpen(true);
  };

  const showError = (text: string) => {
    setSeverity('error');
    setMessage(text);
    setOpen(true);
  };

  const close = () => setOpen(false);

  return { open, message, severity, showSuccess, showError, close };
}
