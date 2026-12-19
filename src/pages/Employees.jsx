import { useEffect, useState, useCallback } from 'react';
import {
  Paper, Typography, Stack, Button, Table, TableHead, TableRow, TableCell, TableBody, Dialog, DialogTitle,
  DialogContent, DialogActions, TextField, MenuItem, Chip, Avatar, Alert,
} from '@mui/material';
import api, { errMsg, assetUrl } from '../api';
import { useToast, CredentialsDialog } from '../components/common';

const empty = { empCode: '', name: '', email: '', role: 'EMPLOYEE', managerId: '', department: '', designation: '', phone: '', joinDate: '' };

export default function Employees() {
  const [rows, setRows] = useState([]);
  const [dlg, setDlg] = useState(null);
  const [creds, setCreds] = useState(null);
  const [importErrors, setImportErrors] = useState([]);
  const [toast, toastNode] = useToast();

  const load = useCallback(() => api.get('/employees').then((r) => setRows(r.data)), []);
  useEffect(() => { load().catch((e) => toast(errMsg(e), 'error')); }, [load, toast]);

  const set = (k) => (e) => setDlg({ ...dlg, [k]: e.target.value });
  const save = async () => {
    try {
      if (dlg.id) { await api.put(`/employees/${dlg.id}`, { ...dlg, isActive: dlg.IsActive ?? true }); toast('Saved'); }
      else { const { data } = await api.post('/employees', dlg); setCreds([data]); }
      setDlg(null); load();
    } catch (e) { toast(errMsg(e), 'error'); }
  };
  const edit = (r) => setDlg({ id: r.Id, empCode: r.EmpCode, name: r.Name, email: r.Email, role: r.Role,
    managerId: r.ManagerId || '', department: r.Department || '', designation: r.Designation || '', phone: r.Phone || '',
    joinDate: r.JoinDate || '', IsActive: !!r.IsActive });
  const reset = async (r) => {
    if (!window.confirm(`Generate a new temporary password for ${r.Name}?`)) return;
    try { const { data } = await api.post(`/employees/${r.Id}/reset-password`, {}); setCreds(data.items); } catch (e) { toast(errMsg(e), 'error'); }
  };

  const downloadTemplate = async () => {
    const r = await api.get('/employees/import/template', { responseType: 'blob' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(r.data); a.download = 'employee-import-template.xlsx'; a.click();
  };
  const exportEmployees = async () => {
    try {
      const r = await api.get('/employees/export', { responseType: 'blob' });
      const url = URL.createObjectURL(r.data);
      const a = document.createElement('a'); a.href = url; a.download = 'employees.xlsx'; a.click();
      URL.revokeObjectURL(url);
    } catch (e) { toast(errMsg(e), 'error'); }
  };
  const importFile = async (e) => {
    const file = e.target.files[0]; e.target.value = '';
    if (!file) return;
    try {
      const fd = new FormData(); fd.append('file', file);
      const { data } = await api.post('/employees/import', fd);
      setImportErrors(data.errors);
      if (data.items.length) setCreds(data.items);
      toast(`${data.items.length} employee(s) imported, ${data.errors.length} error(s)`, data.errors.length ? 'warning' : 'success');
      load();
    } catch (x) { toast(errMsg(x), 'error'); }
  };

  const managers = rows.filter((r) => ['MANAGER', 'HR', 'ADMIN'].includes(r.Role) && r.IsActive);

  return (
    <Paper sx={{ p: 2, overflowX: 'auto' }}>
      {toastNode}
      <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1} flexWrap="wrap" gap={1}>
        <Typography variant="h6">Employees ({rows.length})</Typography>
        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
          <Button onClick={downloadTemplate}>Excel template</Button>
          <Button onClick={exportEmployees}>Export Excel</Button>
          <Button variant="outlined" component="label">Import Excel
            <input hidden type="file" accept=".xlsx" onChange={importFile} />
          </Button>
          <Button variant="contained" onClick={() => setDlg({ ...empty })}>Add Employee</Button>
        </Stack>
      </Stack>
      {importErrors.length > 0 && (
        <Alert severity="warning" onClose={() => setImportErrors([])} sx={{ mb: 1 }}>
          {importErrors.map((x) => <div key={x.row}>Row {x.row}: {x.message}</div>)}
        </Alert>
      )}
      <Table size="small">
        <TableHead><TableRow>
          <TableCell /><TableCell>Code</TableCell><TableCell>Name</TableCell><TableCell>Email</TableCell><TableCell>Role</TableCell>
          <TableCell>Designation</TableCell><TableCell>Manager</TableCell><TableCell>Active</TableCell><TableCell />
        </TableRow></TableHead>
        <TableBody>
          {rows.map((r) => (
            <TableRow key={r.Id}>
              <TableCell><Avatar src={assetUrl(r.PhotoUrl)} sx={{ width: 28, height: 28 }}>{r.Name[0]}</Avatar></TableCell>
              <TableCell>{r.EmpCode}</TableCell><TableCell>{r.Name}</TableCell><TableCell>{r.Email}</TableCell>
              <TableCell>{r.Role === 'ADMIN' ? 'CEO / MD' : r.Role}</TableCell><TableCell>{r.Designation || '-'}</TableCell>
              <TableCell>{r.ManagerName || '-'}</TableCell>
              <TableCell><Chip size="small" label={r.IsActive ? 'Yes' : 'No'} color={r.IsActive ? 'success' : 'default'} /></TableCell>
              <TableCell sx={{ whiteSpace: 'nowrap' }}>
                <Button size="small" onClick={() => edit(r)}>Edit</Button>
                {r.Role !== 'ADMIN' && <Button size="small" color="warning" onClick={() => reset(r)}>Reset Pwd</Button>}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <Dialog open={!!dlg} onClose={() => setDlg(null)} fullWidth maxWidth="sm">
        <DialogTitle>{dlg?.id ? 'Edit' : 'Add'} Employee</DialogTitle>
        {dlg && (
          <DialogContent>
            <Stack spacing={2} sx={{ mt: 1 }}>
              <TextField label="Employee Code" value={dlg.empCode} onChange={set('empCode')} disabled={!!dlg.id} />
              <TextField label="Name" value={dlg.name} onChange={set('name')} />
              <TextField label="Email (login id)" value={dlg.email} onChange={set('email')} disabled={!!dlg.id} />
              <TextField select label="Role" value={dlg.role} onChange={set('role')} disabled={dlg.role === 'ADMIN'}>
                {(dlg.role === 'ADMIN' ? ['ADMIN'] : ['EMPLOYEE', 'MANAGER', 'HR']).map((x) => <MenuItem key={x} value={x}>{x === 'ADMIN' ? 'CEO / MD' : x}</MenuItem>)}
              </TextField>
              <TextField select label="Reporting Manager (gets leave/permission mails)" value={dlg.managerId} onChange={set('managerId')}>
                <MenuItem value="">None</MenuItem>
                {managers.filter((m) => m.Id !== dlg.id).map((m) => <MenuItem key={m.Id} value={m.Id}>{m.Name}</MenuItem>)}
              </TextField>
              <Stack direction="row" spacing={2}>
                <TextField fullWidth label="Department" value={dlg.department} onChange={set('department')} />
                <TextField fullWidth label="Designation" value={dlg.designation} onChange={set('designation')} />
              </Stack>
              <Stack direction="row" spacing={2}>
                <TextField fullWidth label="Phone" value={dlg.phone} onChange={set('phone')} />
                <TextField fullWidth type="date" label="Join Date" InputLabelProps={{ shrink: true }} value={dlg.joinDate} onChange={set('joinDate')} />
              </Stack>
              {dlg.id ? (
                <TextField select label="Active" value={dlg.IsActive ? 'Y' : 'N'} onChange={(e) => setDlg({ ...dlg, IsActive: e.target.value === 'Y' })}>
                  <MenuItem value="Y">Yes</MenuItem><MenuItem value="N">No (cannot login)</MenuItem>
                </TextField>
              ) : <Alert severity="info">A temporary password is generated and emailed. The employee must change it on first login and can complete their profile (photo, DOB, address).</Alert>}
            </Stack>
          </DialogContent>
        )}
        <DialogActions><Button onClick={() => setDlg(null)}>Cancel</Button><Button variant="contained" onClick={save}>Save</Button></DialogActions>
      </Dialog>
      <CredentialsDialog items={creds} onClose={() => setCreds(null)} />
    </Paper>
  );
}
