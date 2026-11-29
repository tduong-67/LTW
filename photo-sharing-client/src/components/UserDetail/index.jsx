import React, { useEffect, useState } from "react";
import {
  Typography,
  Card,
  CardContent,
  CardActions,
  Button,
  Box,
  CircularProgress,
  Alert,
  Divider,
} from "@mui/material";
import { useParams, Link } from "react-router-dom";
import fetchModel from "../../lib/fetchModelData";
import "./styles.css";

/**
 * UserDetail view: Displays detailed info of a user
 * Fetches from /user/:userId
 */
function UserDetail() {
  const { userId } = useParams();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    setError(null);

    fetchModel(`/user/${userId}`)
      .then((response) => {
        if (isMounted) {
          setUser(response.data || response);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (isMounted) {
          setError(err.message || "Failed to load user details");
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

  if (error || !user) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="error">{error || "User not found"}</Alert>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 2 }}>
      <Card variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
        <CardContent>
          <Typography variant="h4" component="h1" gutterBottom sx={{ fontWeight: "bold" }}>
            {user.first_name} {user.last_name}
          </Typography>
          <Divider sx={{ my: 1.5 }} />

          <Box sx={{ mb: 1.5 }}>
            <Typography variant="subtitle2" color="text.secondary">
              Occupation
            </Typography>
            <Typography variant="body1">{user.occupation || "N/A"}</Typography>
          </Box>

          <Box sx={{ mb: 1.5 }}>
            <Typography variant="subtitle2" color="text.secondary">
              Location
            </Typography>
            <Typography variant="body1">{user.location || "N/A"}</Typography>
          </Box>

          <Box sx={{ mb: 1.5 }}>
            <Typography variant="subtitle2" color="text.secondary">
              Description
            </Typography>
            <Typography
              variant="body1"
              dangerouslySetInnerHTML={{ __html: user.description || "N/A" }}
            />
          </Box>
        </CardContent>

        <CardActions sx={{ px: 2, pb: 2 }}>
          <Button
            component={Link}
            to={`/photos/${user._id}`}
            variant="contained"
            color="primary"
          >
            View Photos
          </Button>
        </CardActions>
      </Card>
    </Box>
  );
}

export default UserDetail;
