import { Alert, Snackbar } from '@mui/material';

type Props = {
  open: boolean;
  message: string;
  severity: 'success' | 'error';
  onClose: () => void;
};

export function FeedbackSnackbar({ open, message, severity, onClose }: Props) {
  return (
    <Snackbar open={open} autoHideDuration={3000} onClose={onClose} anchorOrigin={{ vertical: 'top', horizontal: 'right' }}>
      <Alert onClose={onClose} severity={severity} variant="filled" sx={{ width: '100%' }}>
        {message}
      </Alert>
    </Snackbar>
  );
}
