import { useEffect, useState, useCallback } from 'react';
import {
  Paper, Tabs, Tab, Table, TableHead, TableRow, TableCell, TableBody, Button, Dialog, DialogTitle,
  DialogContent, DialogActions, TextField, Stack, Typography, Badge,
} from '@mui/material';
import dayjs from 'dayjs';
import api, { errMsg } from '../api';
import { useToast } from '../components/common';

export default function Approvals() {
  const [tab, setTab] = useState(0);
  const [leaves, setLeaves] = useState([]);
  const [perms, setPerms] = useState([]);
  const [dlg, setDlg] = useState(null); // { kind, id, decision }
  const [remark, setRemark] = useState('');
  const [toast, toastNode] = useToast();

  const load = useCallback(async () => {
    const [l, p] = await Promise.all([api.get('/leave/pending'), api.get('/permission/pending')]);
    setLeaves(l.data); setPerms(p.data);
  }, []);
  useEffect(() => { load().catch((e) => toast(errMsg(e), 'error')); }, [load, toast]);

  const submit = async () => {
    try {
      await api.post(`/${dlg.kind}/${dlg.id}/decide`, { decision: dlg.decision, remark });
      toast(`Request ${dlg.decision.toLowerCase()}. Mail sent to employee.`);
      setDlg(null); setRemark(''); load();
    } catch (e) { toast(errMsg(e), 'error'); }
  };

  const Actions = ({ kind, id }) => (
    <Stack direction="row" spacing={1}>
      <Button size="small" variant="contained" color="success" onClick={() => setDlg({ kind, id, decision: 'APPROVED' })}>Approve</Button>
      <Button size="small" variant="outlined" color="error" onClick={() => setDlg({ kind, id, decision: 'REJECTED' })}>Reject</Button>
    </Stack>
  );

  return (
    <Paper sx={{ p: 2, overflowX: 'auto' }}>
      {toastNode}
      <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 2 }}>
        <Tab label={<Badge color="warning" badgeContent={leaves.length} sx={{ pr: 2 }}>Leave</Badge>} />
        <Tab label={<Badge color="warning" badgeContent={perms.length} sx={{ pr: 2 }}>Permission</Badge>} />
      </Tabs>

      {tab === 0 && (
        <Table size="small">
          <TableHead><TableRow><TableCell>Employee</TableCell><TableCell>Type</TableCell><TableCell>From</TableCell><TableCell>To</TableCell><TableCell>Days</TableCell><TableCell>Reason</TableCell><TableCell /></TableRow></TableHead>
          <TableBody>
            {leaves.map((r) => (
              <TableRow key={r.Id}>
                <TableCell>{r.EmployeeName}<Typography variant="caption" display="block">{r.EmpCode}</Typography></TableCell>
                <TableCell>{r.LeaveCode}</TableCell>
                <TableCell>{dayjs(r.FromDate).format('DD MMM YY')}</TableCell><TableCell>{dayjs(r.ToDate).format('DD MMM YY')}</TableCell>
                <TableCell>{r.Days}</TableCell><TableCell>{r.Reason}</TableCell>
                <TableCell><Actions kind="leave" id={r.Id} /></TableCell>
              </TableRow>
            ))}
            {!leaves.length && <TableRow><TableCell colSpan={7} align="center">No pending leave requests</TableCell></TableRow>}
          </TableBody>
        </Table>
      )}
      {tab === 1 && (
        <Table size="small">
          <TableHead><TableRow><TableCell>Employee</TableCell><TableCell>Date</TableCell><TableCell>Time</TableCell><TableCell>Hours</TableCell><TableCell>Reason</TableCell><TableCell /></TableRow></TableHead>
          <TableBody>
            {perms.map((r) => (
              <TableRow key={r.Id}>
                <TableCell>{r.EmployeeName}<Typography variant="caption" display="block">{r.EmpCode}</Typography></TableCell>
                <TableCell>{dayjs(r.PermDate).format('DD MMM YY')}</TableCell>
                <TableCell>{r.FromTime} - {r.ToTime}</TableCell><TableCell>{r.Hours}</TableCell><TableCell>{r.Reason}</TableCell>
                <TableCell><Actions kind="permission" id={r.Id} /></TableCell>
              </TableRow>
            ))}
            {!perms.length && <TableRow><TableCell colSpan={6} align="center">No pending permission requests</TableCell></TableRow>}
          </TableBody>
        </Table>
      )}

      <Dialog open={!!dlg} onClose={() => setDlg(null)} fullWidth maxWidth="xs">
        <DialogTitle>{dlg?.decision === 'APPROVED' ? 'Approve' : 'Reject'} request</DialogTitle>
        <DialogContent>
          <TextField fullWidth multiline minRows={2} label="Remark (optional)" sx={{ mt: 1 }} value={remark} onChange={(e) => setRemark(e.target.value)} />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDlg(null)}>Cancel</Button>
          <Button variant="contained" color={dlg?.decision === 'APPROVED' ? 'success' : 'error'} onClick={submit}>Confirm</Button>
        </DialogActions>
      </Dialog>
    </Paper>
  );
}
