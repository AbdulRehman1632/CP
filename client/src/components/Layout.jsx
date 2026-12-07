import { Badge, Box, Drawer, List, ListItemButton, ListItemIcon, ListItemText, Typography, Button, AppBar, Toolbar, IconButton, useMediaQuery } from '@mui/material';
import { useEffect, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import MenuIcon from '@mui/icons-material/Menu';
import PeopleIcon from '@mui/icons-material/PeopleAltOutlined';
import ChatIcon from '@mui/icons-material/ChatBubbleOutline';
import FolderIcon from '@mui/icons-material/FolderOpenOutlined';
import RequestsIcon from '@mui/icons-material/HowToRegOutlined';
import { api, getSocket } from '../api';
import { useAuth } from '../AuthContext';

const W = 248;
export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  const wide = useMediaQuery((t) => t.breakpoints.up('md'));
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(0);
  useEffect(() => { // live count of access requests waiting for approval
    if (user.role !== 'admin') return;
    const load = () => api.get('/clients/stats').then((r) => setPending(r.data.pending)).catch(() => {});
    load(); const s = getSocket(); s.on('requests-changed', load);
    return () => s.off('requests-changed', load);
  }, [user.role, pathname]);
  const links = user.role === 'admin'
    ? [['/admin/clients', 'Clients', <PeopleIcon />],
       ['/admin/requests', 'Requests', <Badge color="secondary" badgeContent={pending}><RequestsIcon /></Badge>],
       ['/admin/messages', 'Messages', <ChatIcon />]]
    : [['/portal', 'My folder', <FolderIcon />]];

  const nav = (
    <Box sx={{ bgcolor: 'primary.main', color: '#fff', height: '100%', display: 'flex', flexDirection: 'column', p: 2 }}>
      <Typography variant="h5" sx={{ px: 1.5, py: 2, color: '#fff' }}>Tax Magic</Typography>
      <List sx={{ flex: 1 }}>
        {links.map(([to, label, icon]) => (
          <ListItemButton key={to} component={NavLink} to={to} onClick={() => setOpen(false)}
            selected={pathname.startsWith(to)} sx={{ borderRadius: 1, color: 'inherit', mb: 0.5,
              '&.Mui-selected': { bgcolor: 'rgba(255,255,255,.14)' }, '&:hover': { bgcolor: 'rgba(255,255,255,.08)' } }}>
            <ListItemIcon sx={{ color: 'inherit', minWidth: 38 }}>{icon}</ListItemIcon><ListItemText primary={label} />
          </ListItemButton>
        ))}
      </List>
      <Typography variant="body2" sx={{ px: 1.5, opacity: .8 }}>{user.name}</Typography>
      <Typography variant="caption" sx={{ px: 1.5, opacity: .6, mb: 1 }}>{user.email}</Typography>
      <Button onClick={logout} sx={{ color: '#fff', justifyContent: 'flex-start', px: 1.5 }}>Sign out</Button>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      <Drawer variant={wide ? 'permanent' : 'temporary'} open={wide || open} onClose={() => setOpen(false)}
        sx={{ width: wide ? W : 0, flexShrink: 0, '& .MuiDrawer-paper': { width: W, border: 0 } }}>{nav}</Drawer>
      <Box sx={{ flex: 1, minWidth: 0 }}>
        {!wide && <AppBar position="static" color="primary"><Toolbar>
          <IconButton color="inherit" aria-label="Open menu" onClick={() => setOpen(true)}><MenuIcon /></IconButton>
          <Typography variant="h6" sx={{ ml: 1 }}>Tax Magic</Typography></Toolbar></AppBar>}
        <Box component="main" sx={{ p: { xs: 2, md: 4 }, maxWidth: 1200 }}>{children}</Box>
      </Box>
    </Box>
  );
}
