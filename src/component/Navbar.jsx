import { useState } from 'react';
import {
  AppBar,
  Toolbar,
  Box,
  Button,
  IconButton,
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
  Chip,
  Divider,
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import DashboardIcon from '@mui/icons-material/Dashboard';
import AddPhotoAlternateIcon from '@mui/icons-material/AddPhotoAlternate';
import NewspaperIcon from '@mui/icons-material/Newspaper';
import MailIcon from '@mui/icons-material/Mail';
import GroupIcon from '@mui/icons-material/Group';
import LogoutIcon from '@mui/icons-material/Logout';
import LoginIcon from '@mui/icons-material/Login';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import { useNavigate, useLocation } from 'react-router-dom';
import DMT from '../image/DMT.png';
import { useAuthStore } from '../authContext/auth.jsx';

const NAV_ITEMS = [
  { label: 'Dashboard', path: '/', icon: <DashboardIcon /> },
  { label: 'Add Newspaper', path: '/add', icon: <AddPhotoAlternateIcon /> },
  { label: 'Manage Editions', path: '/view', icon: <NewspaperIcon /> },
  { label: 'Messages', path: '/messages', icon: <MailIcon /> },
  { label: 'Users', path: '/users', icon: <GroupIcon /> },
];

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, user, logout } = useAuthStore();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const handleNavigate = (path) => {
    navigate(path);
    setDrawerOpen(false);
  };

  const handleLogout = async () => {
    await logout();
    setDrawerOpen(false);
    navigate('/signin');
  };

  return (
    <>
      <AppBar
        position="sticky"
        elevation={2}
        sx={{ backgroundColor: '#ffffff', color: '#111827', borderBottom: '2px solid #e5e7eb' }}
      >
        <Box
          onClick={() => handleNavigate('/')}
          sx={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            py: 0.5,
            cursor: 'pointer',
            borderBottom: '1px solid #f1f5f9',
            bgcolor: '#ffffff',
          }}
        >
          <Box
            component="img"
            src={DMT}
            alt="Mashabrum Times Admin"
            sx={{
              height: { xs: 56, sm: 76, md: 92 },
              maxWidth: '95%',
              objectFit: 'contain',
            }}
          />
        </Box>

        <Toolbar
          variant="dense"
          sx={{
            bgcolor: '#111827',
            color: '#ffffff',
            justifyContent: 'space-between',
            minHeight: 48,
            px: { xs: 1.5, md: 3 },
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <IconButton
              color="inherit"
              edge="start"
              onClick={() => setDrawerOpen(true)}
              sx={{ display: { md: 'none' } }}
              aria-label="Open menu"
            >
              <MenuIcon />
            </IconButton>

            <Typography
              variant="subtitle1"
              fontWeight={700}
              sx={{ cursor: 'pointer', mr: 2 }}
              onClick={() => handleNavigate('/')}
            >
              Admin Portal
            </Typography>

            {isAuthenticated && (
              <Box sx={{ display: { xs: 'none', md: 'flex' }, gap: 0.5 }}>
                {NAV_ITEMS.map((item) => {
                  const active = location.pathname === item.path;
                  return (
                    <Button
                      key={item.path}
                      startIcon={item.icon}
                      onClick={() => handleNavigate(item.path)}
                      sx={{
                        color: '#ffffff',
                        textTransform: 'none',
                        fontWeight: active ? 700 : 500,
                        bgcolor: active ? '#dc2626' : 'transparent',
                        '&:hover': { bgcolor: active ? '#b91c1c' : 'rgba(255,255,255,0.12)' },
                        px: 1.5,
                      }}
                    >
                      {item.label}
                    </Button>
                  );
                })}
              </Box>
            )}
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            {isAuthenticated ? (
              <>
                <Chip
                  size="small"
                  label={`${user?.firstName || user?.username || 'Admin'} (${user?.role?.[0] || 'user'})`}
                  sx={{
                    display: { xs: 'none', sm: 'flex' },
                    bgcolor: 'rgba(255,255,255,0.14)',
                    color: '#ffffff',
                  }}
                />
                <Button
                  size="small"
                  variant="outlined"
                  color="inherit"
                  startIcon={<LogoutIcon />}
                  onClick={handleLogout}
                  sx={{ textTransform: 'none', borderColor: 'rgba(255,255,255,0.4)' }}
                >
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Button
                  size="small"
                  color="inherit"
                  startIcon={<LoginIcon />}
                  onClick={() => handleNavigate('/signin')}
                  sx={{ textTransform: 'none' }}
                >
                  Sign In
                </Button>
                <Button
                  size="small"
                  variant="contained"
                  color="error"
                  startIcon={<PersonAddIcon />}
                  onClick={() => handleNavigate('/signup')}
                  sx={{ textTransform: 'none' }}
                >
                  Sign Up
                </Button>
              </>
            )}
          </Box>
        </Toolbar>
      </AppBar>

      <Drawer anchor="left" open={drawerOpen} onClose={() => setDrawerOpen(false)}>
        <Box sx={{ width: 260 }} role="presentation">
          <Box sx={{ p: 2, bgcolor: '#111827', color: '#ffffff' }}>
            <Typography variant="h6" fontWeight={700}>
              Mashabrum Times
            </Typography>
            <Typography variant="caption" color="grey.400">
              {isAuthenticated ? `Signed in as ${user?.username}` : 'Admin Portal'}
            </Typography>
          </Box>
          <Divider />
          <List>
            {isAuthenticated ? (
              <>
                {NAV_ITEMS.map((item) => (
                  <ListItemButton
                    key={item.path}
                    selected={location.pathname === item.path}
                    onClick={() => handleNavigate(item.path)}
                  >
                    <ListItemIcon>{item.icon}</ListItemIcon>
                    <ListItemText primary={item.label} />
                  </ListItemButton>
                ))}
                <Divider sx={{ my: 1 }} />
                <ListItemButton onClick={handleLogout}>
                  <ListItemIcon>
                    <LogoutIcon color="error" />
                  </ListItemIcon>
                  <ListItemText primary="Logout" />
                </ListItemButton>
              </>
            ) : (
              <>
                <ListItemButton onClick={() => handleNavigate('/signin')}>
                  <ListItemIcon>
                    <LoginIcon />
                  </ListItemIcon>
                  <ListItemText primary="Sign In" />
                </ListItemButton>
                <ListItemButton onClick={() => handleNavigate('/signup')}>
                  <ListItemIcon>
                    <PersonAddIcon />
                  </ListItemIcon>
                  <ListItemText primary="Sign Up" />
                </ListItemButton>
              </>
            )}
          </List>
        </Box>
      </Drawer>
    </>
  );
};

export default Navbar;
