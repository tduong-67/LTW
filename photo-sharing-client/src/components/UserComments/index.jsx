import React from "react";
import { Typography, Card, CardActionArea, CardContent, CardMedia, Box, Alert, Divider } from "@mui/material";
import { useParams, useNavigate } from "react-router-dom";
import fetchModel, { SERVER_URL, useFetch, renderStatus, fallbackImg } from "../../lib/fetchModelData";

function UserComments() {
  const { userId } = useParams();
  const navigate = useNavigate();
  const { data, loading, error } = useFetch(
    () => Promise.all([fetchModel(`/user/${userId}`), fetchModel(`/commentsOfUser/${userId}`)])
      .then(([u, c]) => ({ user: u.data || u, comments: c.data || c || [] })),
    [userId]
  );

  const status = renderStatus(loading, error);
  if (status) return status;

  const { user, comments } = data || { user: null, comments: [] };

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
          <Card key={item._id} variant="outlined" sx={{ mb: 2, borderRadius: 2, "&:hover": { boxShadow: 3 } }}>
            <CardActionArea onClick={() => navigate(`/photos/${item.photo_owner_id}`)} sx={{ display: "flex", justifyContent: "flex-start", p: 1.5 }}>
              <CardMedia
                component="img"
                image={`${SERVER_URL}/images/${item.photo_file_name}`}
                alt="thumbnail"
                sx={{ width: 100, height: 100, objectFit: "cover", borderRadius: 1, mr: 2, flexShrink: 0, bgcolor: "#eee" }}
                onError={fallbackImg(item.photo_file_name)}
              />
              <CardContent sx={{ p: 0, flexGrow: 1 }}>
                <Typography variant="caption" color="text.secondary">
                  Commented on: {new Date(item.date_time).toLocaleString()}
                </Typography>
                <Typography variant="body1" sx={{ mt: 0.5, fontWeight: "medium" }}>"{item.comment}"</Typography>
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
