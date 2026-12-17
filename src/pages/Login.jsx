import { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { Box, Paper, TextField, Button, Typography, Alert, Avatar, Stack } from '@mui/material';
import { useAuth } from '../auth/AuthContext';
import { errMsg, assetUrl } from '../api';
import { PasswordField } from '../components/common';

export default function Login() {
  const { user, status, login } = useAuth();
  const nav = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  if (user) return <Navigate to="/" replace />;
  const c = status?.company;

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setErr('');
    try { await login(email, password); nav('/'); } catch (x) { setErr(errMsg(x)); } finally { setBusy(false); }
  };

  return (
    <Box sx={{ minHeight: '100vh', display: 'grid', placeItems: 'center', p: 2 }}>
      <Paper component="form" onSubmit={submit} sx={{ p: 4, width: 380, maxWidth: '100%' }} elevation={3}>
        <Stack alignItems="center" mb={2}>
          {c?.logoUrl && <Avatar variant="rounded" src={assetUrl(c.logoUrl)} sx={{ width: 72, height: 72, mb: 1 }} imgProps={{ style: { objectFit: 'contain' } }} />}
          <Typography variant="h5" fontWeight={700} align="center">{c?.name || 'HR Portal'}</Typography>
          <Typography color="text.secondary">Attendance & Leave Portal</Typography>
        </Stack>
        {err && <Alert severity="error" sx={{ mb: 2 }}>{err}</Alert>}
        <TextField label="Email" fullWidth margin="normal" value={email} onChange={(e) => setEmail(e.target.value)} autoFocus />
        <PasswordField label="Password" margin="normal" value={password} onChange={(e) => setPassword(e.target.value)} />
        <Button type="submit" variant="contained" fullWidth size="large" disabled={busy} sx={{ mt: 2 }}>
          {busy ? 'Signing in...' : 'Sign In'}
        </Button>
      </Paper>
    </Box>
  );
}
