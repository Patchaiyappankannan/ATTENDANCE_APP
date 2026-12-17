import { Chip, Snackbar, Alert, Dialog, DialogTitle, DialogContent, DialogActions, Button, Table, TableHead, TableRow, TableCell, TableBody, Typography, TextField, InputAdornment, IconButton } from '@mui/material';
import { Visibility, VisibilityOff } from '@mui/icons-material';
import { useState, useCallback } from 'react';
import dayjs from 'dayjs';

const colors = { APPROVED: 'success', PRESENT: 'success', PENDING: 'warning', REJECTED: 'error', ABSENT: 'error',
  CANCELLED: 'default', LEAVE: 'info', OFFICE: 'primary', WFH: 'secondary', 'NOT MARKED': 'default',
  ON_TIME: 'success', GRACE: 'warning', LATE: 'error' };
const labels = { ON_TIME: 'On time', GRACE: 'Grace', LATE: 'Late' };

export const StatusChip = ({ value }) =>
  value ? <Chip size="small" label={labels[value] || value} color={colors[value] || 'default'} /> : null;

export function useToast() {
  const [t, setT] = useState({ open: false, msg: '', sev: 'success' });
  const toast = useCallback((msg, sev = 'success') => setT({ open: true, msg, sev }), []);
  const node = (
    <Snackbar open={t.open} autoHideDuration={5000} onClose={() => setT((x) => ({ ...x, open: false }))}
      anchorOrigin={{ vertical: 'top', horizontal: 'center' }}>
      <Alert severity={t.sev} variant="filled">{t.msg}</Alert>
    </Snackbar>
  );
  return [toast, node];
}

export const fmtTime = (v) => (v ? new Date(v).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '-');
export const fmt12 = (hhmm) => (hhmm ? dayjs(`2000-01-01 ${hhmm}`).format('h:mm A') : '');

export function PasswordField({ label, value, onChange, fullWidth = true, ...props }) {
  const [visible, setVisible] = useState(false);
  return (
    <TextField
      {...props}
      fullWidth={fullWidth}
      label={label}
      value={value}
      onChange={onChange}
      type={visible ? 'text' : 'password'}
      InputProps={{
        ...props.InputProps,
        endAdornment: (
          <InputAdornment position="end">
            <IconButton
              aria-label={visible ? 'Hide password' : 'Show password'}
              onClick={() => setVisible((x) => !x)}
              onMouseDown={(e) => e.preventDefault()}
              edge="end"
            >
              {visible ? <VisibilityOff /> : <Visibility />}
            </IconButton>
          </InputAdornment>
        ),
      }}
    />
  );
}

// Shows generated login credentials once, with copy button (share via WhatsApp if mail is not configured)
export function CredentialsDialog({ items, onClose }) {
  const text = (items || [])
    .map((i) => `Login: ${window.location.origin}\nEmail: ${i.email}\nTemporary password: ${i.tempPassword}`)
    .join('\n\n');
  return (
    <Dialog open={!!items} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>Login credentials</DialogTitle>
      <DialogContent>
        <Typography variant="body2" color="text.secondary" mb={1}>
          Credentials are also emailed (if SMTP is configured). Passwords are shown only now – employees must change them on first login.
        </Typography>
        <Table size="small">
          <TableHead><TableRow><TableCell>Name</TableCell><TableCell>Email</TableCell><TableCell>Temp password</TableCell></TableRow></TableHead>
          <TableBody>
            {(items || []).map((i) => (
              <TableRow key={i.email}><TableCell>{i.name}</TableCell><TableCell>{i.email}</TableCell>
                <TableCell sx={{ fontFamily: 'monospace' }}>{i.tempPassword}</TableCell></TableRow>
            ))}
          </TableBody>
        </Table>
      </DialogContent>
      <DialogActions>
        <Button onClick={() => navigator.clipboard?.writeText(text)}>Copy all</Button>
        <Button variant="contained" onClick={onClose}>Done</Button>
      </DialogActions>
    </Dialog>
  );
}
