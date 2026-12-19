import { useEffect, useState, useCallback } from 'react';
import {
  Paper, Typography, Button, Box, ToggleButtonGroup, ToggleButton, Table, TableHead, TableRow,
  TableCell, TableBody, TextField, Stack, Alert, Chip,
} from '@mui/material';
import dayjs from 'dayjs';
import api, { errMsg } from '../api';
import { StatusChip, useToast, fmtTime, fmt12 } from '../components/common';

export default function Attendance() {
  const [today, setToday] = useState(null);
  const [info, setInfo] = useState(null);
  const [mode, setMode] = useState('OFFICE');
  const [rows, setRows] = useState([]);
  const [month, setMonth] = useState(dayjs().format('YYYY-MM'));
  const [busy, setBusy] = useState(false);
  const [clock, setClock] = useState(dayjs());
  const [toast, toastNode] = useToast();

  const load = useCallback(async () => {
    const [t, m] = await Promise.all([api.get('/attendance/today'), api.get('/attendance/my', { params: { month } })]);
    setToday(t.data.record); setInfo(t.data.info); setRows(m.data);
  }, [month]);

  useEffect(() => { load().catch((e) => toast(errMsg(e), 'error')); }, [load, toast]);
  useEffect(() => { const i = setInterval(() => setClock(dayjs()), 1000); return () => clearInterval(i); }, []);

  const getPos = () => new Promise((resolve) => {
    if (!navigator.geolocation) return resolve({});
    navigator.geolocation.getCurrentPosition(
      (p) => resolve({ lat: p.coords.latitude, lng: p.coords.longitude }), () => resolve({}),
      { enableHighAccuracy: true, timeout: 10000 });
  });

  const officeOk = info?.officeNetwork === 'OK';
  useEffect(() => { if (info && info.officeNetwork !== 'OK') setMode('WFH'); }, [info]);

  const checkIn = async () => {
    setBusy(true);
    try {
      // Office = verified by office WiFi IP on the server. WFH = location captured.
      const pos = mode === 'WFH' && !activeBreak ? await getPos() : {};
      if (mode === 'WFH' && !activeBreak && info?.wfhLocationRequired && pos.lat == null) {
        toast('Location is required for WFH. Please allow location access.', 'error'); setBusy(false); return;
      }
      const { data } = await api.post('/attendance/checkin', { mode, ...pos });
      if (data.breakEnded) toast('Break ended');
      else toast(data.ArrivalType === 'LATE' ? 'Checked in – marked LATE' : data.ArrivalType === 'GRACE' ? 'Checked in – grace time used' : 'Checked in on time',
        data.ArrivalType === 'LATE' ? 'warning' : 'success');
      await load();
    } catch (e) { toast(errMsg(e), 'error'); } finally { setBusy(false); }
  };
  const checkOut = async () => {
    setBusy(true);
    try {
      const { data } = await api.post('/attendance/checkout');
      toast(data.breakStarted ? 'Break started' : 'Checked out');
      await load();
    }
    catch (e) { toast(errMsg(e), 'error'); } finally { setBusy(false); }
  };

  const checkedOut = !!today?.CheckOut;
  const checkedIn = !!today?.CheckIn && !checkedOut;
  const hasAttendance = !!today?.CheckIn;
  const activeBreak = info?.activeBreak;
  const onLeave = today?.Status === 'LEAVE' && !checkedIn;
  const holiday = info?.holiday;

  return (
    <Stack spacing={3}>
      {toastNode}
      <Paper sx={{ p: 3 }}>
        <Typography color="text.secondary">{clock.format('dddd, DD MMM YYYY')}</Typography>
        <Typography variant="h3" fontWeight={700}>{clock.format('hh:mm:ss A')}</Typography>

        {info && (
          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ mt: 1.5 }}>
            <Chip label={`Work ${fmt12(info.workStart)} – ${fmt12(info.workEnd)}`} />
            <Chip color={officeOk ? 'success' : 'default'} label={officeOk ? 'On office WiFi' : info.officeNetwork === 'NOT_CONFIGURED' ? 'Office WiFi not set up' : 'Not on office WiFi'} />
            <Chip color="warning" variant="outlined" label={`Grace till ${fmt12(info.graceEnd)} · used ${info.graceUsed}/${info.graceAllowed} this month`} />
            {info.breaks.map((b) => <Chip key={b.Id} variant="outlined" label={`${b.Name} ${fmt12(b.StartTime)}–${fmt12(b.EndTime)}`} />)}
          </Stack>
        )}

        {info?.upcomingHolidays?.length > 0 && (
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            Upcoming holidays: {info.upcomingHolidays.map((h) => `${dayjs(h.date).format('DD MMM')} ${h.name}`).join(' · ')}
          </Typography>
        )}

        {holiday ? <Alert sx={{ mt: 2 }} severity="success">Today is a company holiday: {holiday}. Enjoy!</Alert>
          : onLeave ? <Alert sx={{ mt: 2 }} severity="info">You are on approved leave today.</Alert> : (
          <Box sx={{ mt: 2 }}>
            {!hasAttendance && (
              <ToggleButtonGroup exclusive value={mode} onChange={(_, v) => v && setMode(v)} color="primary" sx={{ mb: 2 }}>
                <ToggleButton value="OFFICE" disabled={!officeOk}>Work From Office</ToggleButton>
                <ToggleButton value="WFH">Work From Home</ToggleButton>
              </ToggleButtonGroup>
            )}
            {!hasAttendance && !officeOk && (
              <Alert severity="info" sx={{ mb: 2 }}>
                {info?.officeNetwork === 'NOT_CONFIGURED'
                  ? 'Office WiFi is not set up yet. Ask the CEO / MD to add it. You can check in as WFH.'
                  : 'Work From Office needs the office WiFi (mobile data / other WiFi is not allowed). Connect to office WiFi, or check in as WFH.'}
                {mode === 'WFH' && ' Your location will be recorded for WFH.'}
              </Alert>
            )}
            <Stack direction="row" spacing={2} alignItems="center" flexWrap="wrap" useFlexGap>
              <Button variant="contained" size="large" color="success" disabled={busy || checkedIn} onClick={checkIn}>Check In</Button>
              <Button variant="contained" size="large" color="error" disabled={busy || !checkedIn} onClick={checkOut}>Check Out</Button>
              {hasAttendance && <StatusChip value={today.Mode} />}
              {hasAttendance && <StatusChip value={today.ArrivalType} />}
            </Stack>
            {hasAttendance && (
              <Typography sx={{ mt: 2 }} color="text.secondary">
                In: <b>{fmtTime(today.CheckIn)}</b> &nbsp; Out: <b>{fmtTime(today.CheckOut)}</b>
                {today.WorkHours != null && <> &nbsp; Net hours (excl. breaks): <b>{today.WorkHours}</b></>}
              </Typography>
            )}
            {!!info?.breakRecords?.length && (
              <Typography sx={{ mt: 1 }} variant="body2" color="text.secondary">
                Breaks: {info.breakRecords.map((b) => `${fmtTime(b.StartedAt)}–${fmtTime(b.EndedAt)}`).join(' · ')}
                {activeBreak && ' (in progress)'}
              </Typography>
            )}
          </Box>
        )}
      </Paper>

      <Paper sx={{ p: 2, overflowX: 'auto' }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1}>
          <Typography variant="h6">My Attendance</Typography>
          <TextField type="month" size="small" value={month} onChange={(e) => setMonth(e.target.value)} />
        </Stack>
        <Table size="small">
          <TableHead><TableRow>
            <TableCell>Date</TableCell><TableCell>Status</TableCell><TableCell>Mode</TableCell><TableCell>Arrival</TableCell>
            <TableCell>In</TableCell><TableCell>Out</TableCell><TableCell>Hours</TableCell>
          </TableRow></TableHead>
          <TableBody>
            {rows.map((r) => (
              <TableRow key={r.Id}>
                <TableCell>{dayjs(r.WorkDate).format('DD MMM, ddd')}</TableCell>
                <TableCell><StatusChip value={r.Status} /></TableCell>
                <TableCell><StatusChip value={r.Mode} /></TableCell>
                <TableCell><StatusChip value={r.ArrivalType} /></TableCell>
                <TableCell>{fmtTime(r.CheckIn)}</TableCell><TableCell>{fmtTime(r.CheckOut)}</TableCell>
                <TableCell>{r.WorkHours ?? '-'}</TableCell>
              </TableRow>
            ))}
            {!rows.length && <TableRow><TableCell colSpan={7} align="center">No records</TableCell></TableRow>}
          </TableBody>
        </Table>
      </Paper>
    </Stack>
  );
}
