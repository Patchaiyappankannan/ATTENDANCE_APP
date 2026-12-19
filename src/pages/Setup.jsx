import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, Paper, Stepper, Step, StepLabel, TextField, Button, Typography, Alert, Stack, Avatar } from '@mui/material';
import api, { errMsg } from '../api';
import { useAuth } from '../auth/AuthContext';
import { PasswordField } from '../components/common';
import { IMAGE_ACCEPT, IMAGE_HELP_TEXT, validateImageFile } from '../utils/imageValidation';

// First-run wizard: CEO / MD registers the company and creates the owner account
export default function Setup() {
  const { setSession, loadStatus } = useAuth();
  const nav = useNavigate();
  const [step, setStep] = useState(0);
  const [f, setF] = useState({ companyName: '', address: '', city: '', phone: '', companyEmail: '', website: '',
    adminName: '', adminEmail: '', adminPhone: '', adminDesignation: 'CEO / MD', adminPassword: '', confirm: '' });
  const [logo, setLogo] = useState(null);
  const [logoError, setLogoError] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const selectLogo = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const error = validateImageFile(file);
    setLogoError(error);
    setLogo(error ? null : file);
  };

  const next = () => {
    if (!f.companyName.trim()) return setErr('Company name is required');
    setErr(''); setStep(1);
  };
  const submit = async () => {
    if (!f.adminName || !f.adminEmail || !f.adminPassword) return setErr('Name, email and password are required');
    if (f.adminPassword.length < 6) return setErr('Password must be at least 6 characters');
    if (f.adminPassword !== f.confirm) return setErr('Passwords do not match');
    setBusy(true); setErr('');
    try {
      const fd = new FormData();
      Object.entries(f).forEach(([k, v]) => k !== 'confirm' && fd.append(k, v));
      if (logo) fd.append('logo', logo);
      const { data } = await api.post('/company/setup', fd);
      setSession(data);
      await loadStatus();
      nav('/settings');
    } catch (e) { setErr(errMsg(e)); } finally { setBusy(false); }
  };

  return (
    <Box sx={{ minHeight: '100vh', display: 'grid', placeItems: 'center', p: 2 }}>
      <Paper sx={{ p: { xs: 2, sm: 4 }, width: 560, maxWidth: '100%' }} elevation={3}>
        <Typography variant="h5" fontWeight={700}>Welcome! Let's set up your company</Typography>
        <Typography color="text.secondary" mb={2}>One-time registration by the CEO / MD. You can add employees afterwards.</Typography>
        <Stepper activeStep={step} sx={{ mb: 3 }}>
          <Step><StepLabel>Company details</StepLabel></Step>
          <Step><StepLabel>Owner account</StepLabel></Step>
        </Stepper>
        {err && <Alert severity="error" sx={{ mb: 2 }}>{err}</Alert>}

        {step === 0 && (
          <Stack spacing={2}>
            <Stack direction="row" spacing={2} alignItems="center">
              <Avatar variant="rounded" src={logo ? URL.createObjectURL(logo) : undefined} sx={{ width: 72, height: 72 }} imgProps={{ style: { objectFit: 'contain' } }}>Logo</Avatar>
              <Button variant="outlined" component="label">Upload logo
                <input hidden type="file" accept={IMAGE_ACCEPT} onChange={selectLogo} />
              </Button>
            </Stack>
            <Typography variant="caption" color="text.secondary">{IMAGE_HELP_TEXT}</Typography>
            {logoError && <Alert severity="error">{logoError}</Alert>}
            <TextField label="Company name *" value={f.companyName} onChange={set('companyName')} />
            <TextField label="Address" multiline minRows={2} value={f.address} onChange={set('address')} />
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <TextField fullWidth label="City" value={f.city} onChange={set('city')} />
              <TextField fullWidth label="Phone" value={f.phone} onChange={set('phone')} />
            </Stack>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <TextField fullWidth label="Company email" value={f.companyEmail} onChange={set('companyEmail')} />
              <TextField fullWidth label="Website" value={f.website} onChange={set('website')} />
            </Stack>
            <Button variant="contained" size="large" onClick={next}>Next</Button>
          </Stack>
        )}

        {step === 1 && (
          <Stack spacing={2}>
            <TextField label="Your name *" value={f.adminName} onChange={set('adminName')} />
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <TextField fullWidth label="Designation" value={f.adminDesignation} onChange={set('adminDesignation')} />
              <TextField fullWidth label="Phone" value={f.adminPhone} onChange={set('adminPhone')} />
            </Stack>
            <TextField label="Login email *" value={f.adminEmail} onChange={set('adminEmail')} />
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <PasswordField label="Password *" value={f.adminPassword} onChange={set('adminPassword')} />
              <PasswordField label="Confirm password *" value={f.confirm} onChange={set('confirm')} />
            </Stack>
            <Stack direction="row" spacing={2}>
              <Button onClick={() => setStep(0)}>Back</Button>
              <Button variant="contained" size="large" disabled={busy} onClick={submit} sx={{ flexGrow: 1 }}>
                {busy ? 'Creating...' : 'Create company & continue'}
              </Button>
            </Stack>
          </Stack>
        )}
      </Paper>
    </Box>
  );
}
