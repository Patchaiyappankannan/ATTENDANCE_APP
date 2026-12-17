import { useEffect, useState } from 'react';
import { Paper, Typography, Stack, TextField, Button, Table, TableHead, TableRow, TableCell, TableBody } from '@mui/material';
import dayjs from 'dayjs';
import api, { errMsg } from '../api';
import { useToast } from '../components/common';

export default function Reports() {
  const [month, setMonth] = useState(dayjs().format('YYYY-MM'));
  const [rows, setRows] = useState([]);
  const [toast, toastNode] = useToast();

  useEffect(() => {
    api.get('/reports/attendance', { params: { month } }).then((r) => setRows(r.data)).catch((e) => toast(errMsg(e), 'error'));
  }, [month, toast]);

  const download = async () => {
    try {
      const r = await api.get('/reports/attendance/export', { params: { month }, responseType: 'blob' });
      const url = URL.createObjectURL(r.data);
      const a = document.createElement('a');
      a.href = url; a.download = `attendance-${month}.xlsx`; a.click();
      URL.revokeObjectURL(url);
    } catch (e) { toast(errMsg(e), 'error'); }
  };

  return (
    <Paper sx={{ p: 2, overflowX: 'auto' }}>
      {toastNode}
      <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1} flexWrap="wrap" gap={1}>
        <Typography variant="h6">Monthly Attendance Report</Typography>
        <Stack direction="row" spacing={1}>
          <TextField type="month" size="small" value={month} onChange={(e) => setMonth(e.target.value)} />
          <Button variant="contained" onClick={download}>Export Excel</Button>
        </Stack>
      </Stack>
      <Table size="small">
        <TableHead><TableRow>
          <TableCell>Employee</TableCell><TableCell align="right">Office</TableCell><TableCell align="right">WFH</TableCell>
          <TableCell align="right">Leave</TableCell><TableCell align="right">Absent</TableCell>
          <TableCell align="right">Grace</TableCell><TableCell align="right">Late</TableCell><TableCell align="right">Hours</TableCell>
        </TableRow></TableHead>
        <TableBody>
          {rows.map((r) => (
            <TableRow key={r.Id}>
              <TableCell>{r.Name}<Typography variant="caption" display="block">{r.EmpCode}</Typography></TableCell>
              <TableCell align="right">{r.OfficeDays}</TableCell><TableCell align="right">{r.WfhDays}</TableCell>
              <TableCell align="right">{r.LeaveDays}</TableCell><TableCell align="right">{r.AbsentDays}</TableCell>
              <TableCell align="right">{r.GraceDays}</TableCell><TableCell align="right">{r.LateMarks}</TableCell><TableCell align="right">{Number(r.TotalHours).toFixed(1)}</TableCell>
            </TableRow>
          ))}
          {!rows.length && <TableRow><TableCell colSpan={8} align="center">No data</TableCell></TableRow>}
        </TableBody>
      </Table>
    </Paper>
  );
}
