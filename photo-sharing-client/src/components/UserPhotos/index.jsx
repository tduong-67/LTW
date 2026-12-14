import React, { useEffect, useRef, useState } from "react";
import { Typography, Card, CardMedia, CardContent, Divider, Box, Alert, Button, TextField } from "@mui/material";
import { useParams, Link, useLocation } from "react-router-dom";
import fetchModel, { postModel, SERVER_URL, useFetch, renderStatus, fallbackImg } from "../../lib/fetchModelData";

function UserPhotos({ refreshKey = 0, onContentChange }) {
  const { userId } = useParams();
  const { state } = useLocation();
  const { data: photos, setData: setPhotos, loading, error } = useFetch(
    () => fetchModel(`/photosOfUser/${userId}`).then((r) => r.data || r || []),
    [userId, refreshKey],
    []
  );
  const [drafts, setDrafts] = useState({});
  const [errors, setErrors] = useState({});
  const [submittingId, setSubmittingId] = useState(null);
  const lastPhotoRef = useRef(null);

  useEffect(() => {
    if (!loading && state?.justUploaded) lastPhotoRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [loading, photos.length, state]);

  const handleAddComment = async (e, photoId) => {
    e.preventDefault();
    const comment = (drafts[photoId] || "").trim();
    if (!comment) return setErrors((p) => ({ ...p, [photoId]: "Comment cannot be empty." }));

    setSubmittingId(photoId);
    setErrors((p) => ({ ...p, [photoId]: "" }));
    try {
      const { data } = await postModel(`/commentsOfPhoto/${photoId}`, { comment });
      setPhotos((prev) => prev.map((p) => (p._id === photoId ? { ...p, comments: [...(p.comments || []), data] } : p)));
      setDrafts((p) => ({ ...p, [photoId]: "" }));
      onContentChange?.({ refreshPhotos: false });
    } catch (err) {
      setErrors((p) => ({ ...p, [photoId]: err.message || "Failed to post comment." }));
    } finally {
      setSubmittingId(null);
    }
  };

  const status = renderStatus(loading && photos.length === 0, error);
  if (status) return status;
  if (photos.length === 0) return <Box sx={{ p: 3 }}><Alert severity="info">No photos found for this user.</Alert></Box>;

  return (
    <Box sx={{ p: 2 }}>
      {photos.map((photo, idx) => (
        <Card key={photo._id} ref={idx === photos.length - 1 ? lastPhotoRef : null} variant="outlined" sx={{ mb: 3, borderRadius: 2 }}>
          <Box sx={{ p: 1.5, pb: 0 }}>
            <Typography variant="caption" color="text.secondary">Posted on: {new Date(photo.date_time).toLocaleString()}</Typography>
          </Box>
          <CardMedia
            component="img"
            image={`${SERVER_URL}/images/${photo.file_name}`}
            alt={photo.file_name}
            sx={{ maxHeight: 500, objectFit: "contain", bgcolor: "#f5f5f5", my: 1 }}
            onError={fallbackImg(photo.file_name)}
          />
          <Divider />
          <CardContent sx={{ pt: 1.5 }}>
            {!photo.comments?.length ? (
              <Typography variant="body2" color="text.secondary" sx={{ fontStyle: "italic" }}>No comments yet.</Typography>
            ) : (
              <Box sx={{ mt: 1.5 }}>
                <Typography variant="subtitle2" sx={{ fontWeight: "bold", mb: 1 }}>Comments ({photo.comments.length}):</Typography>
                {photo.comments.map((c) => (
                  <Box key={c._id} sx={{ p: 1.2, mb: 1, bgcolor: "#f9f9f9", borderRadius: 1, borderLeft: "3px solid #1976d2" }}>
                    <Box sx={{ display: "flex", justifyContent: "space-between", mb: 0.5 }}>
                      {c.user ? (
                        <Typography component={Link} to={`/users/${c.user._id}`} variant="subtitle2" sx={{ fontWeight: "bold", color: "primary.main", textDecoration: "none", "&:hover": { textDecoration: "underline" } }}>
                          {c.user.first_name} {c.user.last_name}
                        </Typography>
                      ) : (
                        <Typography variant="subtitle2" color="text.secondary">Unknown user</Typography>
                      )}
                      <Typography variant="caption" color="text.secondary">{new Date(c.date_time).toLocaleString()}</Typography>
                    </Box>
                    <Typography variant="body2" sx={{ whiteSpace: "pre-wrap" }}>{c.comment}</Typography>
                  </Box>
                ))}
              </Box>
            )}

            <Box component="form" onSubmit={(e) => handleAddComment(e, photo._id)} sx={{ mt: 2, pt: 1.5, borderTop: "1px solid #eee" }}>
              {errors[photo._id] && <Alert severity="error" sx={{ mb: 1.5 }}>{errors[photo._id]}</Alert>}
              <Box sx={{ display: "flex", gap: 1, alignItems: "flex-start" }}>
                <TextField
                  label="Add a comment..."
                  size="small"
                  fullWidth
                  multiline
                  maxRows={3}
                  value={drafts[photo._id] || ""}
                  onChange={(e) => {
                    setDrafts((p) => ({ ...p, [photo._id]: e.target.value }));
                    if (errors[photo._id]) setErrors((p) => ({ ...p, [photo._id]: "" }));
                  }}
                  disabled={submittingId === photo._id}
                />
                <Button type="submit" variant="contained" disabled={submittingId === photo._id} sx={{ flexShrink: 0 }}>
                  {submittingId === photo._id ? "Posting..." : "Post"}
                </Button>
              </Box>
            </Box>
          </CardContent>
        </Card>
      ))}
    </Box>
  );
}

export default UserPhotos;
