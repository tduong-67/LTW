import React, { useEffect, useState } from "react";
import {
  Typography,
  Card,
  CardActionArea,
  CardContent,
  CardMedia,
  Box,
  CircularProgress,
  Alert,
  Divider,
} from "@mui/material";
import { useParams, useNavigate } from "react-router-dom";
import fetchModel from "../../lib/fetchModelData";

const SERVER_URL = "http://localhost:8081";

/**
 * UserComments component (Lab 2 Extra Credit):
 * Shows all comments authored by a given user.
 * Displays a small thumbnail of the photo on which comment was made,
 * and the comment text.
 * Clicking on the comment or photo switches to the photo view containing that photo.
 */
function UserComments() {
  const { userId } = useParams();
  const [comments, setComments] = useState([]);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    setError(null);

    Promise.all([
      fetchModel(`/user/${userId}`),
      fetchModel(`/commentsOfUser/${userId}`),
    ])
      .then(([userRes, commentsRes]) => {
        if (isMounted) {
          setUser(userRes.data || userRes);
          setComments(commentsRes.data || commentsRes || []);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (isMounted) {
          setError(err.message || "Failed to load comments");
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

  return (
    <Box sx={{ p: 2 }}>
      <Typography variant="h5" sx={{ fontWeight: "bold", mb: 2 }}>
        Comments authored by {user ? `${user.first_name} ${user.last_name}` : "User"}
      </Typography>
      <Divider sx={{ mb: 2 }} />

      {comments.length === 0 ? (
        <Alert severity="info">This user has not authored any comments yet.</Alert>
      ) : (
        comments.map((item) => (
          <Card
            key={item._id}
            variant="outlined"
            sx={{
              mb: 2,
              borderRadius: 2,
              "&:hover": { boxShadow: 3 },
            }}
          >
            <CardActionArea
              onClick={() => navigate(`/photos/${item.photo_owner_id}`)}
              sx={{ display: "flex", justifyContent: "flex-start", p: 1.5 }}
            >
              <CardMedia
                component="img"
                image={`${SERVER_URL}/images/${item.photo_file_name}`}
                alt="thumbnail"
                sx={{
                  width: 100,
                  height: 100,
                  objectFit: "cover",
                  borderRadius: 1,
                  mr: 2,
                  flexShrink: 0,
                  backgroundColor: "#eee",
                }}
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = `/images/${item.photo_file_name}`;
                }}
              />
              <CardContent sx={{ p: 0, flexGrow: 1 }}>
                <Typography variant="caption" color="text.secondary">
                  Commented on: {new Date(item.date_time).toLocaleString()}
                </Typography>
                <Typography
                  variant="body1"
                  sx={{ mt: 0.5, fontWeight: "medium", color: "text.primary" }}
                >
                  "{item.comment}"
                </Typography>
                <Typography variant="caption" color="primary" sx={{ mt: 1, display: "block" }}>
                  Click to view full photo and comments &rarr;
                </Typography>
              </CardContent>
            </CardActionArea>
          </Card>
        ))
      )}
    </Box>
  );
}

export default UserComments;
