import { useEffect, useState } from 'react';
import { Paper, Typography, Stack, TextField, Button, Avatar, Alert, Grid, MenuItem, Divider } from '@mui/material';
import api, { errMsg, assetUrl } from '../api';
import { useAuth } from '../auth/AuthContext';
import { PasswordField, useToast } from '../components/common';
import { IMAGE_ACCEPT, IMAGE_HELP_TEXT, validateImageFile } from '../utils/imageValidation';

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [p, setP] = useState(null);
  const [photo, setPhoto] = useState(null);
  const [photoError, setPhotoError] = useState('');
  const [pw, setPw] = useState({ oldPassword: '', newPassword: '', confirm: '' });
  const [toast, toastNode] = useToast();

  useEffect(() => { api.get('/auth/me').then((r) => setP(r.data)).catch((e) => toast(errMsg(e), 'error')); }, [toast]);
  if (!p) return null;
  const set = (k) => (e) => setP({ ...p, [k]: e.target.value });
  const selectPhoto = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const error = validateImageFile(file);
    setPhotoError(error);
    setPhoto(error ? null : file);
  };

  const saveProfile = async () => {
    try {
      const fd = new FormData();
      ['phone', 'gender', 'dob', 'address', 'emergencyContact'].forEach((k) => fd.append(k, p[k] || ''));
      if (photo) fd.append('photo', photo);
      const { data } = await api.put('/auth/profile', fd);
      setP(data); setPhoto(null); updateUser({ photoUrl: data.photoUrl });
      toast('Profile saved');
    } catch (e) { toast(errMsg(e), 'error'); }
  };
  const changePw = async () => {
    if (pw.newPassword !== pw.confirm) return toast('New passwords do not match', 'error');
    try {
      await api.post('/auth/change-password', { oldPassword: pw.oldPassword, newPassword: pw.newPassword });
      updateUser({ mustChangePassword: false });
      setPw({ oldPassword: '', newPassword: '', confirm: '' });
      toast('Password changed');
    } catch (e) { toast(errMsg(e), 'error'); }
  };

  const ro = (label, value) => <TextField fullWidth label={label} value={value || ''} disabled />;

  return (
    <Stack spacing={3} sx={{ maxWidth: 820 }}>
      {toastNode}
      {user.mustChangePassword && <Alert severity="warning">Welcome! Please change your temporary password below to continue.</Alert>}

      <Paper sx={{ p: 3 }}>
        <Stack direction="row" spacing={2} alignItems="center" mb={2}>
          <Avatar src={photo ? URL.createObjectURL(photo) : assetUrl(p.photoUrl)} sx={{ width: 80, height: 80 }}>{p.name[0]}</Avatar>
          <div>
            <Typography variant="h6">{p.name}</Typography>
            <Typography color="text.secondary">{p.designation || (p.role === 'ADMIN' ? 'CEO / MD' : p.role)}</Typography>
            <Button size="small" component="label" sx={{ mt: 0.5 }}>Change photo
              <input hidden type="file" accept={IMAGE_ACCEPT} onChange={selectPhoto} />
            </Button>
            <Typography variant="caption" display="block" color="text.secondary">{IMAGE_HELP_TEXT}</Typography>
          </div>
        </Stack>
        {photoError && <Alert severity="error" sx={{ mb: 2 }}>{photoError}</Alert>}
        <Grid container spacing={2}>
          <Grid item xs={12} sm={4}>{ro('Employee Code', p.empCode)}</Grid>
          <Grid item xs={12} sm={4}>{ro('Email', p.email)}</Grid>
          <Grid item xs={12} sm={4}>{ro('Department', p.department)}</Grid>
          <Grid item xs={12} sm={4}>{ro('Reporting Manager', p.managerName)}</Grid>
          <Grid item xs={12} sm={4}>{ro('Join Date', p.joinDate)}</Grid>
          <Grid item xs={12} sm={4}><TextField fullWidth label="Phone" value={p.phone || ''} onChange={set('phone')} /></Grid>
          <Grid item xs={12} sm={4}>
            <TextField select fullWidth label="Gender" value={p.gender || ''} onChange={set('gender')}>
              <MenuItem value="">-</MenuItem><MenuItem value="Male">Male</MenuItem><MenuItem value="Female">Female</MenuItem><MenuItem value="Other">Other</MenuItem>
            </TextField>
          </Grid>
          <Grid item xs={12} sm={4}><TextField fullWidth type="date" label="Date of Birth" InputLabelProps={{ shrink: true }} value={p.dob || ''} onChange={set('dob')} /></Grid>
          <Grid item xs={12} sm={4}><TextField fullWidth label="Emergency contact" value={p.emergencyContact || ''} onChange={set('emergencyContact')} /></Grid>
          <Grid item xs={12}><TextField fullWidth multiline minRows={2} label="Address" value={p.address || ''} onChange={set('address')} /></Grid>
        </Grid>
        <Button variant="contained" sx={{ mt: 2 }} onClick={saveProfile}>Save profile</Button>
      </Paper>

      <Paper sx={{ p: 3 }}>
        <Typography variant="h6" mb={2}>Change password</Typography>
        <Divider sx={{ mb: 2 }} />
        <Stack spacing={2} sx={{ maxWidth: 360 }}>
          <PasswordField label={user.mustChangePassword ? 'Temporary password' : 'Old password'} value={pw.oldPassword} onChange={(e) => setPw({ ...pw, oldPassword: e.target.value })} />
          <PasswordField label="New password" value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} />
          <PasswordField label="Confirm new password" value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} />
          <Button variant="contained" onClick={changePw}>Update password</Button>
        </Stack>
      </Paper>
    </Stack>
  );
}
