import { useEffect, useState, useCallback } from 'react';
import { Stack, TextField, Button, Table, TableHead, TableRow, TableCell, TableBody, IconButton, Typography, MenuItem } from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import dayjs from 'dayjs';
import api, { errMsg } from '../api';

// Company holiday list (CEO/MD and HR). Holidays are skipped for attendance, absent marking and leave day count.
export default function Holidays({ toast }) {
  const thisYear = dayjs().year();
  const [year, setYear] = useState(thisYear);
  const [rows, setRows] = useState([]);
  const [f, setF] = useState({ date: '', name: '' });

  const load = useCallback(() => api.get('/holidays', { params: { year } }).then((r) => setRows(r.data)), [year]);
  useEffect(() => { load().catch((e) => toast(errMsg(e), 'error')); }, [load, toast]);

  const add = async () => {
    try { await api.post('/holidays', f); setF({ date: '', name: '' }); toast('Holiday added'); load(); }
    catch (e) { toast(errMsg(e), 'error'); }
  };
  const del = async (id) => {
    if (!window.confirm('Delete this holiday?')) return;
    try { await api.delete(`/holidays/${id}`); load(); } catch (e) { toast(errMsg(e), 'error'); }
  };

  return (
    <Stack spacing={2}>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
        <TextField size="small" type="date" label="Date" InputLabelProps={{ shrink: true }} value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} />
        <TextField size="small" fullWidth label="Holiday name (e.g. Pongal)" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })}
          onKeyDown={(e) => e.key === 'Enter' && add()} />
        <Button variant="contained" onClick={add}>Add</Button>
      </Stack>
      <TextField select size="small" label="Year" value={year} onChange={(e) => setYear(Number(e.target.value))} sx={{ width: 140 }}>
        {[thisYear - 1, thisYear, thisYear + 1].map((y) => <MenuItem key={y} value={y}>{y}</MenuItem>)}
      </TextField>
      <Table size="small">
        <TableHead><TableRow><TableCell>Date</TableCell><TableCell>Day</TableCell><TableCell>Holiday</TableCell><TableCell /></TableRow></TableHead>
        <TableBody>
          {rows.map((r) => (
            <TableRow key={r.Id}>
              <TableCell>{dayjs(r.HolidayDate).format('DD MMM YYYY')}</TableCell>
              <TableCell>{dayjs(r.HolidayDate).format('dddd')}</TableCell>
              <TableCell>{r.Name}</TableCell>
              <TableCell align="right"><IconButton color="error" size="small" onClick={() => del(r.Id)}><DeleteIcon /></IconButton></TableCell>
            </TableRow>
          ))}
          {!rows.length && <TableRow><TableCell colSpan={4} align="center"><Typography color="text.secondary">No holidays added for {year}</Typography></TableCell></TableRow>}
        </TableBody>
      </Table>
    </Stack>
  );
}
