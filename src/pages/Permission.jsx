import { useEffect, useState, useCallback } from 'react';
import { Paper, Typography, Stack, TextField, Button, Table, TableHead, TableRow, TableCell, TableBody, Grid, LinearProgress } from '@mui/material';
import dayjs from 'dayjs';
import api, { errMsg } from '../api';
import { StatusChip, useToast } from '../components/common';

export default function Permission() {
  const [rows, setRows] = useState([]);
  const [sum, setSum] = useState({ limit: 0, used: 0, maxHours: 1 });
  const [f, setF] = useState({ permDate: '', fromTime: '', toTime: '', reason: '' });
  const [toast, toastNode] = useToast();

  const load = useCallback(async () => {
    const [r, s] = await Promise.all([api.get('/permission/my'), api.get('/permission/summary')]);
    setRows(r.data); setSum(s.data);
  }, []);
  useEffect(() => { load().catch((e) => toast(errMsg(e), 'error')); }, [load, toast]);

  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const apply = async () => {
    try {
      const { data } = await api.post('/permission/apply', f);
      toast(`Permission applied for ${data.hours} hr(s). Mail sent to approver.`);
      setF({ permDate: '', fromTime: '', toTime: '', reason: '' }); load();
    } catch (e) { toast(errMsg(e), 'error'); }
  };
  const cancel = async (id) => {
    try { await api.post(`/permission/${id}/cancel`); toast('Cancelled'); load(); } catch (e) { toast(errMsg(e), 'error'); }
  };

  return (
    <Stack spacing={3}>
      {toastNode}
      <Paper sx={{ p: 2 }}>
        <Typography>This month: <b>{sum.used}</b> / {sum.limit} permissions used (each max {sum.maxHours} hr)</Typography>
        <LinearProgress variant="determinate" value={Math.min(100, sum.limit ? (sum.used / sum.limit) * 100 : 0)} sx={{ mt: 1, height: 8, borderRadius: 4 }} />
      </Paper>
      <Paper sx={{ p: 3 }}>
        <Typography variant="h6" mb={2}>Apply Permission</Typography>
        <Grid container spacing={2}>
          <Grid item xs={12} md={2}><TextField fullWidth type="date" label="Date" InputLabelProps={{ shrink: true }} value={f.permDate} onChange={set('permDate')} /></Grid>
          <Grid item xs={6} md={2}><TextField fullWidth type="time" label="From" InputLabelProps={{ shrink: true }} value={f.fromTime} onChange={set('fromTime')} /></Grid>
          <Grid item xs={6} md={2}><TextField fullWidth type="time" label="To" InputLabelProps={{ shrink: true }} value={f.toTime} onChange={set('toTime')} /></Grid>
          <Grid item xs={12} md={4}><TextField fullWidth label="Reason" value={f.reason} onChange={set('reason')} /></Grid>
          <Grid item xs={12} md={2}><Button fullWidth variant="contained" size="large" onClick={apply}>Apply</Button></Grid>
        </Grid>
      </Paper>
      <Paper sx={{ p: 2, overflowX: 'auto' }}>
        <Typography variant="h6" mb={1}>My Permission Requests</Typography>
        <Table size="small">
          <TableHead><TableRow>
            <TableCell>Date</TableCell><TableCell>Time</TableCell><TableCell>Hours</TableCell><TableCell>Reason</TableCell>
            <TableCell>Status</TableCell><TableCell>Remark</TableCell><TableCell />
          </TableRow></TableHead>
          <TableBody>
            {rows.map((r) => (
              <TableRow key={r.Id}>
                <TableCell>{dayjs(r.PermDate).format('DD MMM YY')}</TableCell>
                <TableCell>{r.FromTime} - {r.ToTime}</TableCell><TableCell>{r.Hours}</TableCell><TableCell>{r.Reason}</TableCell>
                <TableCell><StatusChip value={r.Status} /></TableCell><TableCell>{r.ApproverRemark}</TableCell>
                <TableCell>{r.Status === 'PENDING' && <Button size="small" color="error" onClick={() => cancel(r.Id)}>Cancel</Button>}</TableCell>
              </TableRow>
            ))}
            {!rows.length && <TableRow><TableCell colSpan={7} align="center">No requests</TableCell></TableRow>}
          </TableBody>
        </Table>
      </Paper>
    </Stack>
  );
}
