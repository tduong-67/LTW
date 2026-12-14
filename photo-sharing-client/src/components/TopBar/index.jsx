import React, { useEffect, useState } from "react";
import { AppBar, Toolbar, Typography, Box, Button, Dialog, DialogTitle, DialogContent, DialogActions, Alert } from "@mui/material";
import { useLocation } from "react-router-dom";
import fetchModel, { postModel } from "../../lib/fetchModelData";

const btnSx = {
  color: "white",
  borderColor: "rgba(255,255,255,0.7)",
  "&:hover": { borderColor: "white", bgcolor: "rgba(255,255,255,0.12)" },
};

function TopBar({ loggedInUser, onLogout, onPhotoUploaded }) {
  const { pathname } = useLocation();
  const [contextText, setContextText] = useState("");
  const [version, setVersion] = useState("");
  const [upload, setUpload] = useState({ open: false, file: null, preview: "", error: "", loading: false });

  useEffect(() => {
    if (!loggedInUser) return setVersion("");
    fetchModel("/test/info")
      .then((res) => {
        const v = (res.data || res)?.version;
        if (v) setVersion(`v${v}`);
      })
      .catch(() => {});
  }, [loggedInUser]);

  useEffect(() => {
    if (!loggedInUser) return setContextText("");
    const [type, id] = pathname.split("/").filter(Boolean);
    if (id) {
      fetchModel(`/user/${id}`)
        .then((res) => {
          const u = res.data || res;
          const name = u ? `${u.first_name} ${u.last_name}` : "";
          const prefix = type === "photos" ? "Photos of " : type === "comments" ? "Comments of " : type === "users" ? "" : null;
          setContextText(prefix !== null ? `${prefix}${name}` : "");
        })
        .catch(() => setContextText(""));
    } else {
      setContextText(type === "users" ? "User List" : "");
    }
  }, [loggedInUser, pathname]);

  useEffect(() => () => upload.preview && URL.revokeObjectURL(upload.preview), [upload.preview]);

  const resetUpload = (open = false) =>
    setUpload((p) => {
      if (p.preview) URL.revokeObjectURL(p.preview);
      return { open, file: null, preview: "", error: "", loading: false };
    });

  const handleFileChange = (e) => {
    const file = e.target.files?.[0] || null;
    setUpload((p) => {
      if (p.preview) URL.revokeObjectURL(p.preview);
      return { ...p, error: "", file, preview: file ? URL.createObjectURL(file) : "" };
    });
  };

  const handleUploadSubmit = async (e) => {
    e.preventDefault();
    if (!upload.file) return setUpload((p) => ({ ...p, error: "Please select an image file to upload." }));
    setUpload((p) => ({ ...p, loading: true, error: "" }));
    try {
      const formData = new FormData();
      formData.append("uploadedphoto", upload.file);
      const res = await postModel("/photos/new", formData);
      resetUpload(false);
      onPhotoUploaded?.(res.data);
    } catch (err) {
      setUpload((p) => ({ ...p, loading: false, error: err.message || "Failed to upload photo." }));
    }
  };

  return (
    <>
      <AppBar position="static">
        <Toolbar sx={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 1 }}>
          <Typography variant="h6" sx={{ fontWeight: "bold" }}>
            Đàm Thái Dương
          </Typography>

          {loggedInUser ? (
            <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
              {contextText && <Typography variant="subtitle1" sx={{ mr: 1 }}>{contextText}</Typography>}
              <Typography variant="body1" sx={{ fontWeight: "medium" }}>Hi {loggedInUser.first_name}</Typography>
              <Button variant="outlined" size="small" onClick={() => resetUpload(true)} sx={btnSx}>Add Photo</Button>
              <Button variant="outlined" size="small" onClick={onLogout} sx={btnSx}>Logout</Button>
            </Box>
          ) : (
            <Typography variant="h6">Please Login</Typography>
          )}
        </Toolbar>
      </AppBar>

      <Dialog open={upload.open} onClose={() => !upload.loading && resetUpload(false)} fullWidth maxWidth="sm">
        <Box component="form" onSubmit={handleUploadSubmit}>
          <DialogTitle>Upload a New Photo</DialogTitle>
          <DialogContent>
            {upload.error && <Alert severity="error" sx={{ mb: 2 }}>{upload.error}</Alert>}
            <Box sx={{ my: 1 }}>
              <input type="file" accept="image/*" onChange={handleFileChange} />
            </Box>
            {upload.preview && (
              <Box sx={{ mt: 2, textAlign: "center" }}>
                <img src={upload.preview} alt="Preview" style={{ maxWidth: "100%", maxHeight: 300, objectFit: "contain", borderRadius: 4, border: "1px solid #ddd" }} />
              </Box>
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={() => !upload.loading && resetUpload(false)} disabled={upload.loading}>Cancel</Button>
            <Button type="submit" variant="contained" disabled={upload.loading}>{upload.loading ? "Uploading..." : "Upload"}</Button>
          </DialogActions>
        </Box>
      </Dialog>
    </>
  );
}

export default TopBar;
