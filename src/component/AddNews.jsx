import { useState, useEffect, useRef } from 'react';
import {
  Box,
  Grid,
  Paper,
  TextField,
  Typography,
  CircularProgress,
  Button,
  Alert,
  Snackbar,
  Card,
  CardMedia,
  CardActions,
  IconButton,
  Stack,
  Chip,
  MenuItem,
} from '@mui/material';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import DeleteIcon from '@mui/icons-material/Delete';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import VisibilityIcon from '@mui/icons-material/Visibility';
import { Formik, Field, Form } from 'formik';
import * as Yup from 'yup';
import { useNavigate } from 'react-router-dom';
import api from '../api/client.js';

const MAX_IMAGES = 12;
const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

const getTodayDate = () => new Date().toISOString().split('T')[0];

const CITIES = ['گلگت بلتستان', 'سکردو', 'گلگت', 'استور', 'ہنزہ', 'دیامر', 'غذر'];

const AddNews = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const [previews, setPreviews] = useState([]);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [submitError, setSubmitError] = useState('');

  const validationSchema = Yup.object({
    Date: Yup.string().required('Issue date is required'),
    title: Yup.string().required('Edition title is required'),
    city: Yup.string().required('Region / City is required'),
    images: Yup.mixed()
      .required('At least 1 newspaper page image is required')
      .test(
        'fileCount',
        `You can upload between 1 and ${MAX_IMAGES} pages`,
        (value) => Array.isArray(value) && value.length > 0 && value.length <= MAX_IMAGES
      )
      .test(
        'fileType',
        'Only JPG, JPEG, PNG, or WEBP images are allowed',
        (value) =>
          Array.isArray(value) && value.every((file) => ALLOWED_TYPES.includes(file.type))
      ),
  });

  const syncPreviews = (files) => {
    setPreviews((prev) => {
      prev.forEach((p) => URL.revokeObjectURL(p.url));
      return files.map((file) => ({
        name: file.name,
        sizeKb: Math.round(file.size / 1024),
        url: URL.createObjectURL(file),
      }));
    });
  };

  useEffect(() => {
    return () => {
      previews.forEach((p) => URL.revokeObjectURL(p.url));
    };
  }, [previews]);

  const handleSubmit = async (values, { resetForm, setSubmitting }) => {
    setSubmitError('');
    try {
      const formData = new FormData();
      formData.append('Date', values.Date);
      formData.append('title', values.title.trim());
      formData.append('city', values.city.trim());
      if (values.description?.trim()) {
        formData.append('description', values.description.trim());
      }
      values.images.forEach((file) => formData.append('images', file));

      await api.post('/product/', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      setSnackbar({
        open: true,
        message: `Newspaper edition for ${values.Date} published successfully!`,
        severity: 'success',
      });

      resetForm({
        values: {
          Date: getTodayDate(),
          title: 'روزنامہ مشہ برم ٹائمز',
          city: 'گلگت بلتستان',
          description: '',
          images: [],
        },
      });
      syncPreviews([]);
    } catch (err) {
      const msg = err.response?.data?.message || 'Error creating newspaper edition.';
      setSubmitError(msg);
      setSnackbar({ open: true, message: msg, severity: 'error' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box sx={{ p: { xs: 2, md: 4 } }}>
      <Grid container justifyContent="center">
        <Grid item xs={12} md={9} lg={8}>
          <Paper sx={{ p: { xs: 2.5, md: 4 }, borderRadius: 3 }} elevation={3}>
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              justifyContent="space-between"
              alignItems={{ xs: 'flex-start', sm: 'center' }}
              spacing={1}
              sx={{ mb: 3 }}
            >
              <Box>
                <Typography variant="h5" fontWeight={700}>
                  Publish Daily Newspaper Edition
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Upload up to {MAX_IMAGES} high-resolution page images in reading order.
                </Typography>
              </Box>
              <Button
                variant="outlined"
                startIcon={<VisibilityIcon />}
                onClick={() => navigate('/view')}
              >
                Manage Editions
              </Button>
            </Stack>

            {submitError && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {submitError}
              </Alert>
            )}

            <Formik
              initialValues={{
                Date: getTodayDate(),
                title: 'روزنامہ مشہ برم ٹائمز',
                city: 'گلگت بلتستان',
                description: '',
                images: [],
              }}
              validationSchema={validationSchema}
              onSubmit={handleSubmit}
            >
              {({ setFieldValue, isSubmitting, errors, touched, values }) => {
                const handleFilesSelected = (e) => {
                  const incoming = Array.from(e.target.files || []);
                  const combined = [...values.images, ...incoming].slice(0, MAX_IMAGES);
                  setFieldValue('images', combined, true);
                  syncPreviews(combined);
                  e.target.value = '';
                };

                const handleRemovePage = (index) => {
                  const updated = values.images.filter((_, i) => i !== index);
                  setFieldValue('images', updated, true);
                  syncPreviews(updated);
                };

                const handleMovePage = (index, direction) => {
                  const target = index + direction;
                  if (target < 0 || target >= values.images.length) return;
                  const updated = [...values.images];
                  [updated[index], updated[target]] = [updated[target], updated[index]];
                  setFieldValue('images', updated, true);
                  syncPreviews(updated);
                };

                return (
                  <Form>
                    <Grid container spacing={2}>
                      <Grid item xs={12} sm={4}>
                        <Field name="Date">
                          {({ field }) => (
                            <TextField
                              label="Issue Date"
                              fullWidth
                              type="date"
                              InputLabelProps={{ shrink: true }}
                              {...field}
                              error={touched.Date && Boolean(errors.Date)}
                              helperText={touched.Date && errors.Date}
                            />
                          )}
                        </Field>
                      </Grid>

                      <Grid item xs={12} sm={4}>
                        <Field name="city">
                          {({ field }) => (
                            <TextField
                              select
                              label="Edition / Region"
                              fullWidth
                              {...field}
                              error={touched.city && Boolean(errors.city)}
                              helperText={touched.city && errors.city}
                            >
                              {CITIES.map((city) => (
                                <MenuItem key={city} value={city}>
                                  {city}
                                </MenuItem>
                              ))}
                            </TextField>
                          )}
                        </Field>
                      </Grid>

                      <Grid item xs={12} sm={4}>
                        <Field name="title">
                          {({ field }) => (
                            <TextField
                              label="Edition Title"
                              fullWidth
                              {...field}
                              error={touched.title && Boolean(errors.title)}
                              helperText={touched.title && errors.title}
                            />
                          )}
                        </Field>
                      </Grid>

                      <Grid item xs={12}>
                        <Field name="description">
                          {({ field }) => (
                            <TextField
                              label="Headline / Edition Summary (Optional)"
                              fullWidth
                              multiline
                              rows={2}
                              {...field}
                            />
                          )}
                        </Field>
                      </Grid>
                    </Grid>

                    <Box
                      sx={{
                        mt: 3,
                        p: 3,
                        border: '2px dashed #cbd5e1',
                        borderRadius: 2,
                        textAlign: 'center',
                        bgcolor: '#f8fafc',
                      }}
                    >
                      <input
                        ref={fileInputRef}
                        type="file"
                        id="product-images"
                        accept="image/jpeg,image/png,image/webp"
                        multiple
                        style={{ display: 'none' }}
                        onChange={handleFilesSelected}
                      />

                      <Button
                        variant="contained"
                        color="secondary"
                        startIcon={<CloudUploadIcon />}
                        onClick={() => fileInputRef.current?.click()}
                        disabled={values.images.length >= MAX_IMAGES}
                      >
                        Select Newspaper Pages ({values.images.length}/{MAX_IMAGES})
                      </Button>

                      <Typography variant="caption" display="block" color="text.secondary" sx={{ mt: 1 }}>
                        Accepted formats: JPG, PNG, WEBP (max 15MB per page)
                      </Typography>

                      {touched.images && errors.images && (
                        <Typography variant="body2" color="error" sx={{ mt: 1 }}>
                          {errors.images}
                        </Typography>
                      )}
                    </Box>

                    {/* Visual Thumbnail Previews */}
                    {previews.length > 0 && (
                      <Grid container spacing={2} sx={{ mt: 2 }}>
                        {previews.map((item, idx) => (
                          <Grid item xs={6} sm={4} md={3} key={`${item.name}-${idx}`}>
                            <Card variant="outlined" sx={{ borderRadius: 2 }}>
                              <Box sx={{ position: 'relative' }}>
                                <CardMedia
                                  component="img"
                                  height="150"
                                  image={item.url}
                                  alt={`Page ${idx + 1}`}
                                  sx={{ objectFit: 'cover', objectPosition: 'top' }}
                                />
                                <Chip
                                  size="small"
                                  label={`Page ${idx + 1}`}
                                  color="primary"
                                  sx={{ position: 'absolute', top: 6, left: 6 }}
                                />
                              </Box>
                              <Box sx={{ px: 1, pt: 0.75 }}>
                                <Typography variant="caption" noWrap display="block">
                                  {item.name}
                                </Typography>
                                <Typography variant="caption" color="text.secondary">
                                  {item.sizeKb} KB
                                </Typography>
                              </Box>
                              <CardActions sx={{ justifyContent: 'space-between', pt: 0 }}>
                                <Box>
                                  <IconButton
                                    size="small"
                                    disabled={idx === 0}
                                    onClick={() => handleMovePage(idx, -1)}
                                    title="Move earlier"
                                  >
                                    <ArrowBackIcon fontSize="small" />
                                  </IconButton>
                                  <IconButton
                                    size="small"
                                    disabled={idx === previews.length - 1}
                                    onClick={() => handleMovePage(idx, 1)}
                                    title="Move later"
                                  >
                                    <ArrowForwardIcon fontSize="small" />
                                  </IconButton>
                                </Box>
                                <IconButton
                                  size="small"
                                  color="error"
                                  onClick={() => handleRemovePage(idx)}
                                  title="Remove page"
                                >
                                  <DeleteIcon fontSize="small" />
                                </IconButton>
                              </CardActions>
                            </Card>
                          </Grid>
                        ))}
                      </Grid>
                    )}

                    <Button
                      type="submit"
                      fullWidth
                      size="large"
                      variant="contained"
                      color="primary"
                      disabled={isSubmitting}
                      sx={{ mt: 3, py: 1.4 }}
                    >
                      {isSubmitting ? <CircularProgress size={24} color="inherit" /> : 'Publish Edition'}
                    </Button>
                  </Form>
                );
              }}
            </Formik>
          </Paper>
        </Grid>
      </Grid>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={5000}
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
    </Box>
  );
};

export default AddNews;
