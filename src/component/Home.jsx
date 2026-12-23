import { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  CardMedia,
  Container,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Grid,
  Typography,
  Paper,
  Stack,
  Chip,
  Skeleton,
  Alert,
} from '@mui/material';
import NewspaperIcon from '@mui/icons-material/Newspaper';
import CollectionsIcon from '@mui/icons-material/Collections';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import MailIcon from '@mui/icons-material/Mail';
import GroupIcon from '@mui/icons-material/Group';
import AddPhotoAlternateIcon from '@mui/icons-material/AddPhotoAlternate';
import VisibilityIcon from '@mui/icons-material/Visibility';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';
import { useNavigate } from 'react-router-dom';
import paper from '../image/paper.png';
import api, { buildMediaUrl } from '../api/client.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

function CityCard({ title, latestDate, editionCount }) {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const handleNavigate = (path) => {
    setOpen(false);
    navigate(path);
  };

  return (
    <>
      <Card
        sx={{
          height: '100%',
          cursor: 'pointer',
          borderRadius: 3,
          boxShadow: 3,
          transition: 'transform 0.2s ease, box-shadow 0.2s ease',
          '&:hover': {
            transform: 'translateY(-4px)',
            boxShadow: 6,
          },
        }}
        onClick={() => setOpen(true)}
      >
        <CardContent sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Chip
            size="small"
            color="primary"
            label={`${editionCount} Editions`}
          />
          <Typography variant="h6" fontWeight={700} dir="rtl">
            {title}
          </Typography>
        </CardContent>
        <CardMedia
          component="img"
          image={paper}
          alt={title}
          sx={{ height: 240, objectFit: 'contain', p: 1, bgcolor: '#f8fafc' }}
        />
        <CardContent sx={{ pt: 1 }}>
          <Typography variant="body2" color="text.secondary" textAlign="center">
            {latestDate ? `Latest Issue: ${latestDate}` : 'Click to add or view today’s paper'}
          </Typography>
        </CardContent>
      </Card>

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle dir="rtl" sx={{ fontWeight: 700 }}>
          {title} — Mashabrum Times
        </DialogTitle>
        <DialogContent dividers>
          <Typography variant="body1">
            What would you like to do with <strong>{title}</strong> edition?
          </Typography>
        </DialogContent>
        <DialogActions sx={{ p: 2, gap: 1 }}>
          <Button
            variant="contained"
            startIcon={<AddPhotoAlternateIcon />}
            onClick={() => handleNavigate('/add')}
          >
            Add NewsPaper
          </Button>
          <Button
            variant="contained"
            color="secondary"
            startIcon={<VisibilityIcon />}
            onClick={() => handleNavigate('/view')}
          >
            View All NewsPapers
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}

export default function Home() {
  const navigate = useNavigate();
  const [editions, setEditions] = useState([]);
  const [userCount, setUserCount] = useState(0);
  const [unreadMessages, setUnreadMessages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    const loadDashboard = async () => {
      setLoading(true);
      setError('');
      try {
        const [editionsRes, usersRes, messagesRes] = await Promise.allSettled([
          api.get('/product/'),
          api.get('/user/getAllUsers'),
          api.get('/contact/'),
        ]);

        if (!active) return;

        if (editionsRes.status === 'fulfilled') {
          setEditions(editionsRes.value.data?.result || []);
        } else {
          setError('Failed to load dashboard data from backend.');
        }

        if (usersRes.status === 'fulfilled') {
          setUserCount((usersRes.value.data?.data || []).length);
        }

        if (messagesRes.status === 'fulfilled') {
          const msgs = messagesRes.value.data?.data || [];
          setUnreadMessages(msgs.filter((m) => m.status === 'unread').length);
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadDashboard();
    return () => {
      active = false;
    };
  }, []);

  const totalPages = editions.reduce(
    (sum, item) => sum + (Array.isArray(item.images) ? item.images.length : 0),
    0
  );
  const latestDate = editions[0]?.Date || null;

  const recentForChart = [...editions].slice(0, 7).reverse();
  const chartData = {
    labels: recentForChart.map((e) => e.Date),
    datasets: [
      {
        label: 'Pages Published',
        data: recentForChart.map((e) => (Array.isArray(e.images) ? e.images.length : 0)),
        backgroundColor: 'rgba(220, 38, 38, 0.78)',
        borderColor: 'rgba(185, 28, 28, 1)',
        borderWidth: 1,
        borderRadius: 6,
      },
    ],
  };

  const statCards = [
    {
      label: 'Total Editions',
      value: editions.length,
      icon: <NewspaperIcon color="primary" fontSize="large" />,
      onClick: () => navigate('/view'),
    },
    {
      label: 'Total Pages',
      value: totalPages,
      icon: <CollectionsIcon color="secondary" fontSize="large" />,
      onClick: () => navigate('/view'),
    },
    {
      label: 'Latest Issue',
      value: latestDate || 'None',
      icon: <CalendarTodayIcon color="success" fontSize="large" />,
      onClick: () => navigate('/add'),
    },
    {
      label: 'Unread Messages',
      value: unreadMessages,
      icon: <MailIcon color="error" fontSize="large" />,
      onClick: () => navigate('/messages'),
    },
    {
      label: 'Registered Users',
      value: userCount,
      icon: <GroupIcon color="info" fontSize="large" />,
      onClick: () => navigate('/users'),
    },
  ];

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        justifyContent="space-between"
        alignItems={{ xs: 'flex-start', sm: 'center' }}
        spacing={2}
        sx={{ mb: 3 }}
      >
        <Box>
          <Typography variant="h4" fontWeight={700}>
            Editorial Dashboard
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Manage daily Mashabrum Times e-paper editions, reader inquiries, and staff accounts.
          </Typography>
        </Box>
        <Stack direction="row" spacing={1.5}>
          <Button
            variant="contained"
            startIcon={<AddPhotoAlternateIcon />}
            onClick={() => navigate('/add')}
          >
            Publish Edition
          </Button>
          <Button
            variant="outlined"
            startIcon={<VisibilityIcon />}
            onClick={() => navigate('/view')}
          >
            View All Editions
          </Button>
        </Stack>
      </Stack>

      {error && (
        <Alert severity="warning" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {/* KPI Row */}
      <Grid container spacing={2.5} sx={{ mb: 4 }}>
        {statCards.map((stat) => (
          <Grid item xs={12} sm={6} md={2.4} key={stat.label}>
            <Paper
              elevation={2}
              onClick={stat.onClick}
              sx={{
                p: 2.5,
                borderRadius: 3,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                transition: 'transform 0.15s ease',
                '&:hover': { transform: 'translateY(-2px)', boxShadow: 4 },
              }}
            >
              <Box>
                <Typography variant="body2" color="text.secondary">
                  {stat.label}
                </Typography>
                {loading ? (
                  <Skeleton width={60} height={36} />
                ) : (
                  <Typography variant="h5" fontWeight={700} sx={{ mt: 0.5 }}>
                    {stat.value}
                  </Typography>
                )}
              </Box>
              {stat.icon}
            </Paper>
          </Grid>
        ))}
      </Grid>

      {/* Main Content */}
      <Grid container spacing={3}>
        <Grid item xs={12} md={4}>
          <CityCard
            title="گلگت بلتستان"
            latestDate={latestDate}
            editionCount={editions.length}
          />
        </Grid>

        <Grid item xs={12} md={8}>
          <Paper elevation={2} sx={{ p: 3, borderRadius: 3, height: '100%' }}>
            <Typography variant="h6" fontWeight={700} gutterBottom>
              Recent Editions Overview
            </Typography>
            {loading ? (
              <Skeleton variant="rectangular" height={240} />
            ) : recentForChart.length > 0 ? (
              <Box sx={{ height: 240 }}>
                <Bar
                  data={chartData}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { legend: { display: false } },
                    scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } },
                  }}
                />
              </Box>
            ) : (
              <Box
                display="flex"
                flexDirection="column"
                alignItems="center"
                justifyContent="center"
                height={220}
              >
                <Typography color="text.secondary" gutterBottom>
                  No newspaper editions published yet.
                </Typography>
                <Button variant="contained" onClick={() => navigate('/add')}>
                  Upload First Edition
                </Button>
              </Box>
            )}
          </Paper>
        </Grid>

        {/* Recent Editions Strip */}
        {editions.length > 0 && (
          <Grid item xs={12}>
            <Paper elevation={2} sx={{ p: 3, borderRadius: 3 }}>
              <Stack
                direction="row"
                justifyContent="space-between"
                alignItems="center"
                sx={{ mb: 2 }}
              >
                <Typography variant="h6" fontWeight={700}>
                  Latest Published Editions
                </Typography>
                <Button size="small" onClick={() => navigate('/view')}>
                  Manage All
                </Button>
              </Stack>
              <Grid container spacing={2}>
                {editions.slice(0, 4).map((edition) => (
                  <Grid item xs={12} sm={6} md={3} key={edition._id}>
                    <Card
                      variant="outlined"
                      sx={{ cursor: 'pointer', borderRadius: 2 }}
                      onClick={() => navigate('/view')}
                    >
                      <CardMedia
                        component="img"
                        height="160"
                        image={buildMediaUrl(edition.images?.[0])}
                        alt={edition.Date}
                        sx={{ objectFit: 'cover', objectPosition: 'top' }}
                      />
                      <CardContent sx={{ py: 1.5 }}>
                        <Typography variant="subtitle2" fontWeight={700}>
                          {edition.Date}
                        </Typography>
                        <Typography variant="caption" color="text.secondary" display="block">
                          {edition.city || 'گلگت بلتستان'} • {edition.images?.length || 0} pages
                        </Typography>
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            </Paper>
          </Grid>
        )}
      </Grid>
    </Container>
  );
}
