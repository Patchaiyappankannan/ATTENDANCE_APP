import { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import {
  AppBar, Toolbar, Typography, Drawer, List, ListItemButton, ListItemIcon, ListItemText,
  Box, IconButton, Button, Chip, Avatar, useMediaQuery,
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import AccessTime from '@mui/icons-material/AccessTime';
import EventBusy from '@mui/icons-material/EventBusy';
import Timelapse from '@mui/icons-material/Timelapse';
import Approval from '@mui/icons-material/FactCheck';
import Groups from '@mui/icons-material/Groups';
import Assessment from '@mui/icons-material/Assessment';
import Badge from '@mui/icons-material/Badge';
import Settings from '@mui/icons-material/Settings';
import Person from '@mui/icons-material/Person';
import { useAuth } from '../auth/AuthContext';
import { assetUrl } from '../api';

const W = 230;
const ALL = ['EMPLOYEE', 'MANAGER', 'HR', 'ADMIN'];

export default function Layout() {
  const { user, status, logout } = useAuth();
  const nav = useNavigate();
  const mobile = useMediaQuery('(max-width:900px)');
  const [open, setOpen] = useState(false);
  const company = status?.company;

  const items = [
    { to: '/', label: 'Attendance', icon: <AccessTime />, roles: ALL },
    { to: '/leave', label: 'Leave', icon: <EventBusy />, roles: ['EMPLOYEE', 'MANAGER'] },
    { to: '/permission', label: 'Permission', icon: <Timelapse />, roles: ['EMPLOYEE', 'MANAGER'] },
    { to: '/approvals', label: 'Approvals', icon: <Approval />, roles: ['MANAGER', 'HR', 'ADMIN'] },
    { to: '/team', label: 'Team Attendance', icon: <Groups />, roles: ['MANAGER', 'HR', 'ADMIN'] },
    { to: '/reports', label: 'Reports', icon: <Assessment />, roles: ['MANAGER', 'HR', 'ADMIN'] },
    { to: '/employees', label: 'Employees', icon: <Badge />, roles: ['HR', 'ADMIN'] },
    { to: '/settings', label: 'Company Settings', icon: <Settings />, roles: ['HR', 'ADMIN'] },
    { to: '/profile', label: 'My Profile', icon: <Person />, roles: ALL },
  ].filter((i) => i.roles.includes(user.role));

  const drawer = (
    <Box sx={{ pt: 1 }}>
      <Toolbar />
      <List>
        {items.map((i) => (
          <ListItemButton key={i.to} component={NavLink} to={i.to} end={i.to === '/'} onClick={() => setOpen(false)}
            sx={{ '&.active': { bgcolor: 'primary.main', color: '#fff', '& .MuiListItemIcon-root': { color: '#fff' } }, mx: 1, borderRadius: 2, mb: 0.5 }}>
            <ListItemIcon sx={{ minWidth: 38 }}>{i.icon}</ListItemIcon>
            <ListItemText primary={i.label} />
          </ListItemButton>
        ))}
      </List>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex' }}>
      <AppBar position="fixed" sx={{ zIndex: (t) => t.zIndex.drawer + 1 }}>
        <Toolbar>
          {mobile && <IconButton color="inherit" onClick={() => setOpen(true)}><MenuIcon /></IconButton>}
          {company?.logoUrl && <Avatar variant="rounded" src={assetUrl(company.logoUrl)} sx={{ bgcolor: '#fff', mr: 1.5, width: 36, height: 36 }} imgProps={{ style: { objectFit: 'contain' } }} />}
          <Typography variant="h6" noWrap sx={{ flexGrow: 1 }}>{company?.name || 'HR Portal'}</Typography>
          <Chip size="small" label={user.role === 'ADMIN' ? 'CEO / MD' : user.role} sx={{ mr: 1, color: '#fff', borderColor: '#fff' }} variant="outlined" />
          <Avatar src={assetUrl(user.photoUrl)} sx={{ width: 30, height: 30, mr: 1 }}>{user.name?.[0]}</Avatar>
          <Typography sx={{ mr: 2, display: { xs: 'none', sm: 'block' } }}>{user.name}</Typography>
          <Button color="inherit" onClick={() => { logout(); nav('/login'); }}>Logout</Button>
        </Toolbar>
      </AppBar>
      <Drawer variant={mobile ? 'temporary' : 'permanent'} open={mobile ? open : true} onClose={() => setOpen(false)}
        sx={{ width: W, '& .MuiDrawer-paper': { width: W, boxSizing: 'border-box' } }}>
        {drawer}
      </Drawer>
      <Box component="main" sx={{ flexGrow: 1, p: { xs: 1.5, md: 3 }, minWidth: 0 }}>
        <Toolbar />
        <Outlet />
      </Box>
    </Box>
  );
}
