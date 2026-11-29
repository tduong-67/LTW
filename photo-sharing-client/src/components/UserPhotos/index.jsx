import React, { useEffect, useState } from "react";
import {
  Typography,
  Card,
  CardMedia,
  CardContent,
  Divider,
  Box,
  CircularProgress,
  Alert,
  Button,
} from "@mui/material";
import { useParams, Link } from "react-router-dom";
import fetchModel from "../../lib/fetchModelData";
import "./styles.css";

const SERVER_URL = "http://localhost:8081";

/**
 * UserPhotos component: Displays photos of a user and their comments
 * Supports both standard view and Stepper (Advanced Features) view
 */
function UserPhotos({ advancedFeatures = false }) {
  const { userId } = useParams();
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    setError(null);
    setActiveStep(0);

    fetchModel(`/photosOfUser/${userId}`)
      .then((response) => {
        if (isMounted) {
          setPhotos(response.data || response || []);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (isMounted) {
          setError(err.message || "Failed to load photos");
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [userId]);

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", p: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="error">{error}</Alert>
      </Box>
    );
  }

  if (!photos || photos.length === 0) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="info">No photos found for this user.</Alert>
      </Box>
    );
  }

  const renderComments = (comments) => {
    if (!comments || comments.length === 0) {
      return (
        <Typography variant="body2" color="text.secondary" sx={{ fontStyle: "italic" }}>
          No comments yet.
        </Typography>
      );
    }

    return (
      <Box sx={{ mt: 1.5 }}>
        <Typography variant="subtitle2" sx={{ fontWeight: "bold", mb: 1 }}>
          Comments ({comments.length}):
        </Typography>
        {comments.map((c) => (
          <Box
            key={c._id}
            sx={{
              p: 1.2,
              mb: 1,
              bgcolor: "#f9f9f9",
              borderRadius: 1,
              borderLeft: "3px solid #1976d2",
            }}
          >
            <Box sx={{ display: "flex", justifyContent: "space-between", mb: 0.5 }}>
              {c.user ? (
                <Typography
                  component={Link}
                  to={`/users/${c.user._id}`}
                  variant="subtitle2"
                  sx={{
                    fontWeight: "bold",
                    color: "primary.main",
                    textDecoration: "none",
                    "&:hover": { textDecoration: "underline" },
                  }}
                >
                  {c.user.first_name} {c.user.last_name}
                </Typography>
              ) : (
                <Typography variant="subtitle2" color="text.secondary">
                  Unknown user
                </Typography>
              )}
              <Typography variant="caption" color="text.secondary">
                {new Date(c.date_time).toLocaleString()}
              </Typography>
            </Box>
            <Typography variant="body2" sx={{ whiteSpace: "pre-wrap" }}>
              {c.comment}
            </Typography>
          </Box>
        ))}
      </Box>
    );
  };

  const renderPhotoCard = (photo) => (
    <Card key={photo._id} variant="outlined" sx={{ mb: 3, borderRadius: 2 }}>
      <Box sx={{ p: 1.5, pb: 0 }}>
        <Typography variant="caption" color="text.secondary">
          Posted on: {new Date(photo.date_time).toLocaleString()}
        </Typography>
      </Box>
      <CardMedia
        component="img"
        image={`${SERVER_URL}/images/${photo.file_name}`}
        alt={photo.file_name}
        sx={{
          maxHeight: 500,
          objectFit: "contain",
          backgroundColor: "#f5f5f5",
          my: 1,
        }}
        onError={(e) => {
          // fallback if backend image fails, try relative images/
          e.target.onerror = null;
          e.target.src = `/images/${photo.file_name}`;
        }}
      />
      <Divider />
      <CardContent sx={{ pt: 1.5 }}>{renderComments(photo.comments)}</CardContent>
    </Card>
  );

  // Stepper view if advancedFeatures is enabled
  if (advancedFeatures) {
    const currentPhoto = photos[activeStep];
    return (
      <Box sx={{ p: 2 }}>
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            mb: 2,
          }}
        >
          <Button
            variant="outlined"
            disabled={activeStep === 0}
            onClick={() => setActiveStep((prev) => prev - 1)}
          >
            Previous
          </Button>
          <Typography variant="body1" sx={{ fontWeight: "bold" }}>
            Photo {activeStep + 1} of {photos.length}
          </Typography>
          <Button
            variant="outlined"
            disabled={activeStep === photos.length - 1}
            onClick={() => setActiveStep((prev) => prev + 1)}
          >
            Next
          </Button>
        </Box>
        {currentPhoto && renderPhotoCard(currentPhoto)}
      </Box>
    );
  }

  // Standard all-photos view
  return <Box sx={{ p: 2 }}>{photos.map((photo) => renderPhotoCard(photo))}</Box>;
}

export default UserPhotos;
