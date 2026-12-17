import { useEffect, useState } from 'react';
import { Stack, Typography, TextField, Button, Chip, Alert } from '@mui/material';
import api, { errMsg } from '../api';

// Visible only to CEO / MD (role ADMIN). Employees can do Work-From-Office check-in only from these networks.
export default function OfficeNetwork({ toast }) {
  const [ips, setIps] = useState([]);
  const [myIp, setMyIp] = useState('');
  const [val, setVal] = useState('');

  useEffect(() => {
    Promise.all([api.get('/company/office-network'), api.get('/company/my-ip')])
      .then(([a, b]) => { setIps(a.data.ips); setMyIp(b.data.ip); })
      .catch((e) => toast(errMsg(e), 'error'));
  }, [toast]);

  const add = (x) => {
    const v = (x ?? val).trim();
    if (v && !ips.includes(v)) setIps([...ips, v]);
    setVal('');
  };
  const save = async () => {
    try { const { data } = await api.put('/company/office-network', { ips }); setIps(data.ips); toast('Office network saved'); }
    catch (e) { toast(errMsg(e), 'error'); }
  };

  return (
    <Stack spacing={2}>
      <Alert severity="info">
        Work From Office check-in works only when the employee is on one of these networks. Mobile data and other WiFi are blocked.
        Use the office router's <b>public IP</b> (ask your ISP for a static IP). If the server is inside the office LAN, add the
        LAN range instead (example <b>192.168.1.0/24</b>).
      </Alert>
      <Typography>Your current network IP: <b>{myIp || '...'}</b></Typography>
      <Button variant="outlined" sx={{ alignSelf: 'flex-start' }} onClick={() => add(myIp)} disabled={!myIp}>
        I'm on office WiFi – add this IP
      </Button>
      <Stack direction="row" spacing={1}>
        <TextField size="small" fullWidth label="Add IP or range (e.g. 203.0.113.10 or 203.0.113.0/24)" value={val}
          onChange={(e) => setVal(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && add()} />
        <Button variant="outlined" onClick={() => add()}>Add</Button>
      </Stack>
      <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
        {ips.map((x) => <Chip key={x} label={x} onDelete={() => setIps(ips.filter((y) => y !== x))} />)}
        {!ips.length && <Typography color="text.secondary">No office network added – nobody can check in as Office yet.</Typography>}
      </Stack>
      <Button variant="contained" sx={{ alignSelf: 'flex-start' }} onClick={save}>Save office network</Button>
    </Stack>
  );
}
