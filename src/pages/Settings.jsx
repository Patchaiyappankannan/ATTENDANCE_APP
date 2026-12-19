import { useEffect, useState } from 'react';
import {
  Paper, Typography, Stack, TextField, Button, Tabs, Tab, Avatar, IconButton, FormGroup, FormControlLabel, Checkbox, Alert,
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import api, { errMsg, assetUrl } from '../api';
import { useAuth } from '../auth/AuthContext';
import OfficeNetwork from './OfficeNetwork';
import Holidays from './Holidays';
import { useToast } from '../components/common';
import { IMAGE_ACCEPT, IMAGE_HELP_TEXT, validateImageFile } from '../utils/imageValidation';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function SettingsPage() {
  const { loadStatus, user } = useAuth();
  const [tab, setTab] = useState('company');
  const [co, setCo] = useState(null);
  const [logo, setLogo] = useState(null);
  const [logoError, setLogoError] = useState('');
  const [s, setS] = useState(null);
  const [breaks, setBreaks] = useState([]);
  const [toast, toastNode] = useToast();

  useEffect(() => {
    Promise.all([api.get('/company'), api.get('/company/policy')]).then(([c, p]) => {
      setCo(c.data); setS(p.data.settings); setBreaks(p.data.breaks.map(({ Name, StartTime, EndTime }) => ({ name: Name, StartTime, EndTime })));
    }).catch((e) => toast(errMsg(e), 'error'));
  }, [toast]);
  if (!co || !s) return null;

  const setC = (k) => (e) => setCo({ ...co, [k]: e.target.value });
  const setS1 = (k) => (e) => setS({ ...s, [k]: e.target.value });
  const selectLogo = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const error = validateImageFile(file);
    setLogoError(error);
    setLogo(error ? null : file);
  };
  const weekOff = (s.WEEK_OFF || '').split(',').filter(Boolean).map(Number);
  const toggleDay = (d) => {
    const n = weekOff.includes(d) ? weekOff.filter((x) => x !== d) : [...weekOff, d].sort();
    setS({ ...s, WEEK_OFF: n.join(',') });
  };

  const saveCompany = async () => {
    try {
      const fd = new FormData();
      ['name', 'address', 'city', 'phone', 'email', 'website'].forEach((k) => fd.append(k, co[k === 'name' ? 'Name' : k.charAt(0).toUpperCase() + k.slice(1)] ?? ''));
      if (logo) fd.append('logo', logo);
      const { data } = await api.put('/company', fd);
      setCo(data); setLogo(null); await loadStatus(); toast('Company details saved');
    } catch (e) { toast(errMsg(e), 'error'); }
  };
  const savePolicy = async () => {
    try { await api.put('/company/policy', { settings: s, breaks }); toast('Timings & policy saved'); }
    catch (e) { toast(errMsg(e), 'error'); }
  };
  const num = (k, label, help) => <TextField label={label} type="number" helperText={help} value={s[k] ?? ''} onChange={setS1(k)} />;

  return (
    <Paper sx={{ p: 2, width: '100%', maxWidth: 1200 }}>
      {toastNode}
      <Tabs value={tab} onChange={(_, v) => setTab(v)} variant="scrollable" sx={{ mb: 2 }}>
        <Tab value="company" label="Company" /><Tab value="timings" label="Timings & Breaks" />
        <Tab value="policy" label="Leave & Permission" /><Tab value="holidays" label="Holidays" /><Tab value="other" label="Week-off & WFH" />
        {user.role === 'ADMIN' && <Tab value="network" label="Office WiFi (CEO/MD)" />}
      </Tabs>

      {tab === 'company' && (
        <Stack spacing={2}>
          <Stack direction="row" spacing={2} alignItems="center">
            <Avatar variant="rounded" src={logo ? URL.createObjectURL(logo) : assetUrl(co.LogoUrl)} sx={{ width: 72, height: 72 }} imgProps={{ style: { objectFit: 'contain' } }}>Logo</Avatar>
            <Button variant="outlined" component="label">Change logo
              <input hidden type="file" accept={IMAGE_ACCEPT} onChange={selectLogo} />
            </Button>
          </Stack>
          <Typography variant="caption" color="text.secondary">{IMAGE_HELP_TEXT}</Typography>
          {logoError && <Alert severity="error">{logoError}</Alert>}
          <TextField label="Company name" value={co.Name || ''} onChange={(e) => setCo({ ...co, Name: e.target.value })} />
          <TextField label="Address" multiline minRows={2} value={co.Address || ''} onChange={(e) => setCo({ ...co, Address: e.target.value })} />
          <Stack direction="row" spacing={2}>
            <TextField fullWidth label="City" value={co.City || ''} onChange={(e) => setCo({ ...co, City: e.target.value })} />
            <TextField fullWidth label="Phone" value={co.Phone || ''} onChange={(e) => setCo({ ...co, Phone: e.target.value })} />
          </Stack>
          <Stack direction="row" spacing={2}>
            <TextField fullWidth label="Email" value={co.Email || ''} onChange={(e) => setCo({ ...co, Email: e.target.value })} />
            <TextField fullWidth label="Website" value={co.Website || ''} onChange={(e) => setCo({ ...co, Website: e.target.value })} />
          </Stack>
          <Button variant="contained" onClick={saveCompany} sx={{ alignSelf: 'flex-start' }}>Save company</Button>
        </Stack>
      )}

      {tab === 'timings' && (
        <Stack spacing={2}>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <TextField fullWidth type="time" label="Work start" InputLabelProps={{ shrink: true }} value={s.WORK_START} onChange={setS1('WORK_START')} />
            <TextField fullWidth type="time" label="Work end" InputLabelProps={{ shrink: true }} value={s.WORK_END} onChange={setS1('WORK_END')} />
          </Stack>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <TextField fullWidth type="time" label="Grace time until" InputLabelProps={{ shrink: true }} value={s.GRACE_END} onChange={setS1('GRACE_END')}
              helperText="Check-in after work start but before this time is allowed as grace" />
            {num('GRACE_PER_MONTH', 'Grace allowed per month', 'After this many, grace arrivals count as late')}
          </Stack>
          <Typography variant="subtitle1" fontWeight={600}>Breaks (deducted from working hours)</Typography>
          {breaks.map((b, i) => (
            <Stack key={i} direction="row" spacing={1} alignItems="center">
              <TextField size="small" label="Name" value={b.name} onChange={(e) => setBreaks(breaks.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)))} />
              <TextField size="small" type="time" label="From" InputLabelProps={{ shrink: true }} value={b.StartTime} onChange={(e) => setBreaks(breaks.map((x, j) => (j === i ? { ...x, StartTime: e.target.value } : x)))} />
              <TextField size="small" type="time" label="To" InputLabelProps={{ shrink: true }} value={b.EndTime} onChange={(e) => setBreaks(breaks.map((x, j) => (j === i ? { ...x, EndTime: e.target.value } : x)))} />
              <IconButton color="error" onClick={() => setBreaks(breaks.filter((_, j) => j !== i))}><DeleteIcon /></IconButton>
            </Stack>
          ))}
          <Button sx={{ alignSelf: 'flex-start' }} onClick={() => setBreaks([...breaks, { name: 'Break', StartTime: '12:00', EndTime: '12:15' }])}>+ Add break</Button>
          <Button variant="contained" onClick={savePolicy} sx={{ alignSelf: 'flex-start' }}>Save timings</Button>
        </Stack>
      )}

      {tab === 'policy' && (
        <Stack spacing={2}>
          <Alert severity="info">Paid leave (Casual or Sick) is shared: employees get this many paid leave days per month. Extra days must be Loss of Pay.</Alert>
          {num('PAID_LEAVE_PER_MONTH', 'Paid leave per month (CL / SL)')}
          {num('PERM_PER_MONTH', 'Permissions allowed per month')}
          {num('PERM_MAX_HOURS', 'Maximum hours per permission')}
          <Button variant="contained" onClick={savePolicy} sx={{ alignSelf: 'flex-start' }}>Save policy</Button>
        </Stack>
      )}

      {tab === 'holidays' && <Holidays toast={toast} />}

      {tab === 'network' && <OfficeNetwork toast={toast} />}

      {tab === 'other' && (
        <Stack spacing={2}>
          <Typography variant="subtitle1" fontWeight={600}>Weekly off days</Typography>
          <FormGroup row>
            {DAYS.map((d, i) => <FormControlLabel key={d} label={d} control={<Checkbox checked={weekOff.includes(i)} onChange={() => toggleDay(i)} />} />)}
          </FormGroup>
          <Typography variant="subtitle1" fontWeight={600}>Work From Home</Typography>
          <FormControlLabel label="Location is compulsory for WFH check-in (otherwise it is recorded when the employee allows it)"
            control={<Checkbox checked={s.WFH_LOCATION_REQUIRED === '1'} onChange={(e) => setS({ ...s, WFH_LOCATION_REQUIRED: e.target.checked ? '1' : '0' })} />} />
          <Button variant="contained" onClick={savePolicy} sx={{ alignSelf: 'flex-start' }}>Save</Button>
        </Stack>
      )}
    </Paper>
  );
}
