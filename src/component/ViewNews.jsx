import { useState, useEffect, useCallback, useRef } from 'react';
import {
  Box,
  Card,
  CardContent,
  CardMedia,
  CardActions,
  Typography,
  Grid,
  Skeleton,
  Container,
  Stack,
  TextField,
  Button,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Alert,
  Snackbar,
  InputAdornment,
  CircularProgress,
  MenuItem,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import VisibilityIcon from '@mui/icons-material/Visibility';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import AddPhotoAlternateIcon from '@mui/icons-material/AddPhotoAlternate';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import CloseIcon from '@mui/icons-material/Close';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import { useNavigate } from 'react-router-dom';
import api, { buildMediaUrl } from '../api/client.js';

const CITIES = ['گلگت بلتستان', 'سکردو', 'گلگت', 'استور', 'ہنزہ', 'دیامر', 'غذر'];

const ViewNews = () => {
  const navigate = useNavigate();
  const editFileInputRef = useRef(null);

  const [editions, setEditions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [dateFilter, setDateFilter] = useState('');

  // Reader modal state
  const [viewEdition, setViewEdition] = useState(null);
  const [activePageIndex, setActivePageIndex] = useState(0);

  // Edit modal state
  const [editEdition, setEditEdition] = useState(null);
  const [editForm, setEditForm] = useState({
    Date: '',
    title: '',
    city: 'گلگت بلتستان',
    description: '',
    existingImages: [],
    newFiles: [],
  });
  const [newFilePreviews, setNewFilePreviews] = useState([]);
  const [savingEdit, setSavingEdit] = useState(false);

  // Delete modal state
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  const fetchEditions = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.get('/product/');
      setEditions(response.data?.result ?? []);
    } catch (err) {
      setError(err.response?.data?.message || 'Error fetching newspaper editions.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEditions();
  }, [fetchEditions]);

  useEffect(() => {
    return () => {
      newFilePreviews.forEach((p) => URL.revokeObjectURL(p.url));
    };
  }, [newFilePreviews]);

  const filteredEditions = editions.filter((item) => {
    const matchesDate = !dateFilter || item.Date === dateFilter;
    const term = search.trim().toLowerCase();
    const matchesSearch =
      !term ||
      item.Date?.toLowerCase().includes(term) ||
      item.title?.toLowerCase().includes(term) ||
      item.city?.toLowerCase().includes(term) ||
      item.description?.toLowerCase().includes(term);
    return matchesDate && matchesSearch;
  });

  const openReader = (edition) => {
    setViewEdition(edition);
    setActivePageIndex(0);
  };

  const openEditDialog = (edition) => {
    newFilePreviews.forEach((p) => URL.revokeObjectURL(p.url));
    setNewFilePreviews([]);
    setEditEdition(edition);
    setEditForm({
      Date: edition.Date || '',
      title: edition.title || 'روزنامہ مشہ برم ٹائمز',
      city: edition.city || 'گلگت بلتستان',
      description: edition.description || '',
      existingImages: Array.isArray(edition.images) ? [...edition.images] : [],
      newFiles: [],
    });
  };

  const handleEditFilesChange = (e) => {
    const files = Array.from(e.target.files || []);
    const totalAllowed = 12 - editForm.existingImages.length;
    const combinedNew = [...editForm.newFiles, ...files].slice(0, Math.max(0, totalAllowed));

    newFilePreviews.forEach((p) => URL.revokeObjectURL(p.url));
    setNewFilePreviews(
      combinedNew.map((file) => ({ name: file.name, url: URL.createObjectURL(file) }))
    );
    setEditForm((prev) => ({ ...prev, newFiles: combinedNew }));
    e.target.value = '';
  };

  const removeExistingImage = (imgPath) => {
    setEditForm((prev) => ({
      ...prev,
      existingImages: prev.existingImages.filter((p) => p !== imgPath),
    }));
  };

  const removeNewFile = (idx) => {
    const updated = editForm.newFiles.filter((_, i) => i !== idx);
    newFilePreviews.forEach((p) => URL.revokeObjectURL(p.url));
    setNewFilePreviews(updated.map((file) => ({ name: file.name, url: URL.createObjectURL(file) })));
    setEditForm((prev) => ({ ...prev, newFiles: updated }));
  };

  const handleSaveEdit = async () => {
    if (!editEdition) return;
    if (editForm.existingImages.length + editForm.newFiles.length === 0) {
      setSnackbar({
        open: true,
        message: 'At least 1 newspaper page image is required.',
        severity: 'error',
      });
      return;
    }

    setSavingEdit(true);
    try {
      const formData = new FormData();
      formData.append('Date', editForm.Date);
      formData.append('title', editForm.title);
      formData.append('city', editForm.city);
      formData.append('description', editForm.description);
      formData.append('existingImages', JSON.stringify(editForm.existingImages));
      editForm.newFiles.forEach((file) => formData.append('images', file));

      const res = await api.put(`/product/${editEdition._id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      const updated = res.data?.result;
      setEditions((prev) =>
        prev.map((item) => (item._id === editEdition._id ? updated : item))
      );
      setEditEdition(null);
      setSnackbar({
        open: true,
        message: 'Newspaper edition updated successfully.',
        severity: 'success',
      });
    } catch (err) {
      setSnackbar({
        open: true,
        message: err.response?.data?.message || 'Error updating newspaper edition.',
        severity: 'error',
      });
    } finally {
      setSavingEdit(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/product/${deleteTarget._id}`);
      setEditions((prev) => prev.filter((item) => item._id !== deleteTarget._id));
      setDeleteTarget(null);
      setSnackbar({
        open: true,
        message: 'Newspaper edition deleted successfully.',
        severity: 'success',
      });
    } catch (err) {
      setSnackbar({
        open: true,
        message: err.response?.data?.message || 'Failed to delete edition.',
        severity: 'error',
      });
    } finally {
      setDeleting(false);
    }
  };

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
            Published Newspaper Editions
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Browse, inspect all pages, edit, or delete editions.
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<AddPhotoAlternateIcon />}
          onClick={() => navigate('/add')}
        >
          Add New Edition
        </Button>
      </Stack>

      {/* Filters */}
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ mb: 3 }}>
        <TextField
          placeholder="Search by date, city, or title..."
          size="small"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          sx={{ minWidth: { sm: 280 } }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon fontSize="small" />
              </InputAdornment>
            ),
          }}
        />
        <TextField
          type="date"
          size="small"
          label="Filter by Date"
          InputLabelProps={{ shrink: true }}
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
        />
        {(search || dateFilter) && (
          <Button
            size="small"
            onClick={() => {
              setSearch('');
              setDateFilter('');
            }}
          >
            Clear Filters
          </Button>
        )}
      </Stack>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      <Grid container spacing={3}>
        {loading ? (
          Array.from(new Array(4)).map((_, idx) => (
            <Grid item xs={12} sm={6} md={4} lg={3} key={idx}>
              <Card sx={{ borderRadius: 3 }}>
                <Skeleton variant="rectangular" height={280} />
                <CardContent>
                  <Skeleton width="60%" />
                  <Skeleton width="40%" />
                </CardContent>
              </Card>
            </Grid>
          ))
        ) : filteredEditions.length === 0 ? (
          <Grid item xs={12}>
            <Box textAlign="center" py={6} bgcolor="white" borderRadius={3} boxShadow={1}>
              <Typography variant="h6" color="text.secondary" gutterBottom>
                No newspaper editions match your criteria.
              </Typography>
              <Button variant="contained" onClick={() => navigate('/add')}>
                Publish an Edition
              </Button>
            </Box>
          </Grid>
        ) : (
          filteredEditions.map((akhbar) => {
            const firstImageUrl = buildMediaUrl(akhbar.images?.[0]);
            return (
              <Grid item xs={12} sm={6} md={4} lg={3} key={akhbar._id}>
                <Card
                  sx={{
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    borderRadius: 3,
                    boxShadow: 3,
                  }}
                >
                  <Box sx={{ position: 'relative', cursor: 'pointer' }} onClick={() => openReader(akhbar)}>
                    <CardMedia
                      component="img"
                      height="260"
                      image={firstImageUrl}
                      alt={`Edition ${akhbar.Date}`}
                      sx={{ objectFit: 'cover', objectPosition: 'top', bgcolor: '#f1f5f9' }}
                    />
                    <Chip
                      size="small"
                      label={`${akhbar.images?.length || 0} Pages`}
                      color="primary"
                      sx={{ position: 'absolute', top: 10, right: 10 }}
                    />
                  </Box>
                  <CardContent sx={{ flexGrow: 1 }}>
                    <Typography variant="subtitle1" fontWeight={700} dir="rtl">
                      {akhbar.title || 'روزنامہ مشہ برم ٹائمز'}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Issue Date: <strong>{akhbar.Date}</strong>
                    </Typography>
                    <Typography variant="body2" color="text.secondary" dir="rtl">
                      Region: {akhbar.city || 'گلگت بلتستان'}
                    </Typography>
                  </CardContent>
                  <CardActions sx={{ justifyContent: 'space-between', px: 2, pb: 2 }}>
                    <Button
                      size="small"
                      startIcon={<VisibilityIcon />}
                      onClick={() => openReader(akhbar)}
                    >
                      Read
                    </Button>
                    <Box>
                      <IconButton
                        size="small"
                        color="primary"
                        onClick={() => openEditDialog(akhbar)}
                        title="Edit edition"
                      >
                        <EditIcon fontSize="small" />
                      </IconButton>
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => setDeleteTarget(akhbar)}
                        title="Delete edition"
                      >
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </Box>
                  </CardActions>
                </Card>
              </Grid>
            );
          })
        )}
      </Grid>

      {/* Page Reader Dialog */}
      <Dialog
        open={Boolean(viewEdition)}
        onClose={() => setViewEdition(null)}
        maxWidth="lg"
        fullWidth
      >
        {viewEdition && (
          <>
            <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Box>
                <Typography variant="h6" fontWeight={700}>
                  {viewEdition.title || 'روزنامہ مشہ برم ٹائمز'} — {viewEdition.Date}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Page {activePageIndex + 1} of {viewEdition.images?.length || 0} ({viewEdition.city || 'گلگت بلتستان'})
                </Typography>
              </Box>
              <IconButton onClick={() => setViewEdition(null)}>
                <CloseIcon />
              </IconButton>
            </DialogTitle>
            <DialogContent dividers sx={{ bgcolor: '#1e293b', textAlign: 'center' }}>
              {viewEdition.images?.[activePageIndex] && (
                <Box
                  component="img"
                  src={buildMediaUrl(viewEdition.images[activePageIndex])}
                  alt={`Page ${activePageIndex + 1}`}
                  sx={{ maxWidth: '100%', maxHeight: '72vh', objectFit: 'contain', borderRadius: 1 }}
                />
              )}
              <Stack direction="row" justifyContent="center" alignItems="center" spacing={2} sx={{ mt: 2 }}>
                <Button
                  variant="contained"
                  disabled={activePageIndex === 0}
                  startIcon={<ChevronLeftIcon />}
                  onClick={() => setActivePageIndex((i) => Math.max(0, i - 1))}
                >
                  Prev Page
                </Button>
                <Stack direction="row" spacing={1} flexWrap="wrap" justifyContent="center">
                  {viewEdition.images?.map((img, idx) => (
                    <Button
                      key={idx}
                      size="small"
                      variant={idx === activePageIndex ? 'contained' : 'outlined'}
                      color={idx === activePageIndex ? 'error' : 'inherit'}
                      sx={{ color: 'white', borderColor: 'rgba(255,255,255,0.4)' }}
                      onClick={() => setActivePageIndex(idx)}
                    >
                      {idx + 1}
                    </Button>
                  ))}
                </Stack>
                <Button
                  variant="contained"
                  disabled={activePageIndex >= (viewEdition.images?.length || 1) - 1}
                  endIcon={<ChevronRightIcon />}
                  onClick={() =>
                    setActivePageIndex((i) =>
                      Math.min((viewEdition.images?.length || 1) - 1, i + 1)
                    )
                  }
                >
                  Next Page
                </Button>
              </Stack>
            </DialogContent>
          </>
        )}
      </Dialog>

      {/* Edit Edition Dialog */}
      <Dialog
        open={Boolean(editEdition)}
        onClose={() => !savingEdit && setEditEdition(null)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>Edit Newspaper Edition</DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={2} sx={{ mt: 0.5 }}>
            <Grid item xs={12} sm={4}>
              <TextField
                label="Issue Date"
                type="date"
                fullWidth
                InputLabelProps={{ shrink: true }}
                value={editForm.Date}
                onChange={(e) => setEditForm((p) => ({ ...p, Date: e.target.value }))}
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField
                select
                label="Region / City"
                fullWidth
                value={editForm.city}
                onChange={(e) => setEditForm((p) => ({ ...p, city: e.target.value }))}
              >
                {CITIES.map((city) => (
                  <MenuItem key={city} value={city}>
                    {city}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField
                label="Edition Title"
                fullWidth
                value={editForm.title}
                onChange={(e) => setEditForm((p) => ({ ...p, title: e.target.value }))}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                label="Description"
                fullWidth
                multiline
                rows={2}
                value={editForm.description}
                onChange={(e) => setEditForm((p) => ({ ...p, description: e.target.value }))}
              />
            </Grid>
          </Grid>

          <Typography variant="subtitle2" sx={{ mt: 3, mb: 1 }}>
            Current Pages ({editForm.existingImages.length})
          </Typography>
          <Grid container spacing={1.5}>
            {editForm.existingImages.map((imgPath, idx) => (
              <Grid item xs={6} sm={3} key={imgPath}>
                <Card variant="outlined">
                  <CardMedia
                    component="img"
                    height="120"
                    image={buildMediaUrl(imgPath)}
                    alt={`Existing ${idx + 1}`}
                    sx={{ objectFit: 'cover', objectPosition: 'top' }}
                  />
                  <CardActions sx={{ justifyContent: 'space-between', py: 0.5 }}>
                    <Typography variant="caption">Page {idx + 1}</Typography>
                    <IconButton
                      size="small"
                      color="error"
                      onClick={() => removeExistingImage(imgPath)}
                    >
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </CardActions>
                </Card>
              </Grid>
            ))}
          </Grid>

          <Box sx={{ mt: 2 }}>
            <input
              ref={editFileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              style={{ display: 'none' }}
              onChange={handleEditFilesChange}
            />
            <Button
              variant="outlined"
              startIcon={<CloudUploadIcon />}
              onClick={() => editFileInputRef.current?.click()}
              disabled={editForm.existingImages.length + editForm.newFiles.length >= 12}
            >
              Add More Pages
            </Button>
          </Box>

          {newFilePreviews.length > 0 && (
            <Grid container spacing={1.5} sx={{ mt: 1 }}>
              {newFilePreviews.map((item, idx) => (
                <Grid item xs={6} sm={3} key={`${item.name}-${idx}`}>
                  <Card variant="outlined">
                    <CardMedia
                      component="img"
                      height="120"
                      image={item.url}
                      alt={item.name}
                      sx={{ objectFit: 'cover', objectPosition: 'top' }}
                    />
                    <CardActions sx={{ justifyContent: 'space-between', py: 0.5 }}>
                      <Chip size="small" label="New" color="success" />
                      <IconButton size="small" color="error" onClick={() => removeNewFile(idx)}>
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </CardActions>
                  </Card>
                </Grid>
              ))}
            </Grid>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setEditEdition(null)} disabled={savingEdit}>
            Cancel
          </Button>
          <Button variant="contained" onClick={handleSaveEdit} disabled={savingEdit}>
            {savingEdit ? <CircularProgress size={20} color="inherit" /> : 'Save Changes'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={Boolean(deleteTarget)} onClose={() => !deleting && setDeleteTarget(null)}>
        <DialogTitle>Delete Newspaper Edition?</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete the edition for{' '}
            <strong>{deleteTarget?.Date}</strong>? This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteTarget(null)} disabled={deleting}>
            Cancel
          </Button>
          <Button
            variant="contained"
            color="error"
            onClick={handleConfirmDelete}
            disabled={deleting}
          >
            {deleting ? <CircularProgress size={20} color="inherit" /> : 'Delete'}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
      >
        <Alert
          onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
          severity={snackbar.severity}
          variant="filled"
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Container>
  );
};

export default ViewNews;
