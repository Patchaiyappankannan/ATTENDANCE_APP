import { useEffect, useState, useCallback } from 'react';
import {
  Paper, Typography, Stack, TextField, MenuItem, Button, Table, TableHead, TableRow, TableCell,
  TableBody, Grid,
} from '@mui/material';
import dayjs from 'dayjs';
import api, { errMsg } from '../api';
import { StatusChip, useToast } from '../components/common';

export default function Leave() {
  const [types, setTypes] = useState([]);
  const [bal, setBal] = useState(null);
  const [rows, setRows] = useState([]);
  const [f, setF] = useState({ leaveTypeId: '', fromDate: '', toDate: '', reason: '' });
  const [toast, toastNode] = useToast();

  const load = useCallback(async () => {
    const [t, b, r] = await Promise.all([api.get('/leave/types'), api.get('/leave/balance'), api.get('/leave/my')]);
    setTypes(t.data); setBal(b.data); setRows(r.data);
  }, []);
  useEffect(() => { load().catch((e) => toast(errMsg(e), 'error')); }, [load, toast]);

  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const apply = async () => {
    try {
      const { data } = await api.post('/leave/apply', f);
      toast(`Leave applied for ${data.days} day(s). Mail sent to approver.`);
      setF({ leaveTypeId: '', fromDate: '', toDate: '', reason: '' }); load();
    } catch (e) { toast(errMsg(e), 'error'); }
  };
  const cancel = async (id) => {
    try { await api.post(`/leave/${id}/cancel`); toast('Cancelled'); load(); } catch (e) { toast(errMsg(e), 'error'); }
  };

  return (
    <Stack spacing={3}>
      {toastNode}
      {bal && (
        <Paper sx={{ p: 2, maxWidth: 420 }}>
          <Typography color="text.secondary">Paid leave this month (CL / SL)</Typography>
          <Typography variant="h4" fontWeight={700}>{bal.remaining} <Typography component="span" color="text.secondary">of {bal.quota} left</Typography></Typography>
          <Typography variant="caption">Extra leave in the month must be applied as Loss of Pay (LOP).</Typography>
        </Paper>
      )}

      <Paper sx={{ p: 3 }}>
        <Typography variant="h6" mb={2}>Apply Leave</Typography>
        <Grid container spacing={2}>
          <Grid item xs={12} md={3}>
            <TextField select fullWidth label="Leave Type" value={f.leaveTypeId} onChange={set('leaveTypeId')}>
              {types.map((t) => <MenuItem key={t.Id} value={t.Id}>{t.Name}</MenuItem>)}
            </TextField>
          </Grid>
          <Grid item xs={6} md={2}><TextField fullWidth type="date" label="From" InputLabelProps={{ shrink: true }} value={f.fromDate} onChange={set('fromDate')} /></Grid>
          <Grid item xs={6} md={2}><TextField fullWidth type="date" label="To" InputLabelProps={{ shrink: true }} value={f.toDate} onChange={set('toDate')} /></Grid>
          <Grid item xs={12} md={3}><TextField fullWidth label="Reason" value={f.reason} onChange={set('reason')} /></Grid>
          <Grid item xs={12} md={2}><Button fullWidth variant="contained" size="large" onClick={apply}>Apply</Button></Grid>
        </Grid>
      </Paper>

      <Paper sx={{ p: 2, overflowX: 'auto' }}>
        <Typography variant="h6" mb={1}>My Leave Requests</Typography>
        <Table size="small">
          <TableHead><TableRow>
            <TableCell>Type</TableCell><TableCell>From</TableCell><TableCell>To</TableCell><TableCell>Days</TableCell>
            <TableCell>Reason</TableCell><TableCell>Status</TableCell><TableCell>Remark</TableCell><TableCell />
          </TableRow></TableHead>
          <TableBody>
            {rows.map((r) => (
              <TableRow key={r.Id}>
                <TableCell>{r.LeaveCode}</TableCell>
                <TableCell>{dayjs(r.FromDate).format('DD MMM YY')}</TableCell>
                <TableCell>{dayjs(r.ToDate).format('DD MMM YY')}</TableCell>
                <TableCell>{r.Days}</TableCell><TableCell>{r.Reason}</TableCell>
                <TableCell><StatusChip value={r.Status} /></TableCell><TableCell>{r.ApproverRemark}</TableCell>
                <TableCell>{r.Status === 'PENDING' && <Button size="small" color="error" onClick={() => cancel(r.Id)}>Cancel</Button>}</TableCell>
              </TableRow>
            ))}
            {!rows.length && <TableRow><TableCell colSpan={8} align="center">No requests</TableCell></TableRow>}
          </TableBody>
        </Table>
      </Paper>
    </Stack>
  );
}
