import { useEffect, useState } from 'react';
import { Paper, Typography, Stack, TextField, Table, TableHead, TableRow, TableCell, TableBody } from '@mui/material';
import dayjs from 'dayjs';
import api, { errMsg } from '../api';
import { StatusChip, useToast, fmtTime } from '../components/common';

export default function Team() {
  const [date, setDate] = useState(dayjs().format('YYYY-MM-DD'));
  const [rows, setRows] = useState([]);
  const [toast, toastNode] = useToast();

  useEffect(() => {
    api.get('/attendance/team', { params: { date } }).then((r) => setRows(r.data)).catch((e) => toast(errMsg(e), 'error'));
  }, [date, toast]);

  const c = (s) => rows.filter((r) => r.Status === s).length;
  return (
    <Paper sx={{ p: 2, overflowX: 'auto' }}>
      {toastNode}
      <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1} flexWrap="wrap" gap={1}>
        <Typography variant="h6">Team Attendance</Typography>
        <TextField type="date" size="small" value={date} onChange={(e) => setDate(e.target.value)} />
      </Stack>
      <Typography color="text.secondary" mb={1}>
        Present: {c('PRESENT')} · Leave: {c('LEAVE')} · Absent: {c('ABSENT')} · Not marked: {c('NOT MARKED')}
      </Typography>
      <Table size="small">
        <TableHead><TableRow>
          <TableCell>Employee</TableCell><TableCell>Status</TableCell><TableCell>Mode</TableCell>
          <TableCell>In</TableCell><TableCell>Out</TableCell><TableCell>Hours</TableCell><TableCell>Arrival</TableCell>
        </TableRow></TableHead>
        <TableBody>
          {rows.map((r) => (
            <TableRow key={r.EmployeeId}>
              <TableCell>{r.Name}<Typography variant="caption" display="block">{r.EmpCode}</Typography></TableCell>
              <TableCell><StatusChip value={r.Status} /></TableCell><TableCell><StatusChip value={r.Mode} /></TableCell>
              <TableCell>{fmtTime(r.CheckIn)}</TableCell><TableCell>{fmtTime(r.CheckOut)}</TableCell>
              <TableCell>{r.WorkHours ?? '-'}</TableCell><TableCell><StatusChip value={r.ArrivalType} /></TableCell>
            </TableRow>
          ))}
          {!rows.length && <TableRow><TableCell colSpan={7} align="center">No employees</TableCell></TableRow>}
        </TableBody>
      </Table>
    </Paper>
  );
}
