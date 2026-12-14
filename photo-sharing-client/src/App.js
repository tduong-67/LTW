import React, { useCallback, useEffect, useState } from "react";
import { Grid, Paper, Box, CircularProgress, Snackbar, Alert } from "@mui/material";
import { BrowserRouter as Router, Route, Routes, Navigate, useNavigate } from "react-router-dom";
import TopBar from "./components/TopBar";
import UserDetail from "./components/UserDetail";
import UserList from "./components/UserList";
import UserPhotos from "./components/UserPhotos";
import UserComments from "./components/UserComments";
import Login from "./components/Login";
import Register from "./components/Register";
import fetchModel, { postModel } from "./lib/fetchModelData";

function AppContent() {
  const navigate = useNavigate();
  const [loggedInUser, setLoggedInUser] = useState(null);
  const [checking, setChecking] = useState(true);
  const [listKey, setListKey] = useState(0);
  const [photoKey, setPhotoKey] = useState(0);
  const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "success" });

  useEffect(() => {
    let active = true;
    fetchModel("/admin/session", { notifyOn401: false })
      .then((res) => active && setLoggedInUser(res.data || null))
      .catch(() => active && setLoggedInUser(null))
      .finally(() => active && setChecking(false));
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const onUnauth = () => {
      setLoggedInUser(null);
      navigate("/login", { replace: true });
    };
    window.addEventListener("auth:unauthorized", onUnauth);
    return () => window.removeEventListener("auth:unauthorized", onUnauth);
  }, [navigate]);

  const handleLoginSuccess = useCallback((user) => {
    setLoggedInUser(user);
    setListKey((k) => k + 1);
    navigate(`/users/${user._id}`, { replace: true });
  }, [navigate]);

  const handleLogout = useCallback(async () => {
    try { await postModel("/admin/logout", {}, { notifyOn401: false }); } catch (_) {}
    setLoggedInUser(null);
    navigate("/login", { replace: true });
  }, [navigate]);

  const handleContentChange = useCallback(({ refreshPhotos = true } = {}) => {
    setListKey((k) => k + 1);
    if (refreshPhotos) setPhotoKey((k) => k + 1);
  }, []);

  const handlePhotoUploaded = useCallback(() => {
    setListKey((k) => k + 1);
    setPhotoKey((k) => k + 1);
    setSnackbar({ open: true, message: "Photo uploaded successfully!", severity: "success" });
    if (loggedInUser) navigate(`/photos/${loggedInUser._id}`, { state: { justUploaded: Date.now() } });
  }, [loggedInUser, navigate]);

  if (checking) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100vh" }}>
        <CircularProgress />
      </Box>
    );
  }

  const closeSnackbar = () => setSnackbar((p) => ({ ...p, open: false }));

  const paneSx = { height: "calc(100vh - 96px)", p: "10px", overflowY: "auto", boxSizing: "border-box" };

  return (
    <div>
      <Grid container spacing={2}>
        <Grid item xs={12}>
          <TopBar loggedInUser={loggedInUser} onLogout={handleLogout} onPhotoUploaded={handlePhotoUploaded} />
        </Grid>
        <Grid item sm={3} xs={12}>
          <Paper sx={paneSx} elevation={2}>
            <UserList loggedInUser={loggedInUser} refreshKey={listKey} />
          </Paper>
        </Grid>
        <Grid item sm={9} xs={12}>
          <Paper sx={paneSx} elevation={2}>
            {loggedInUser ? (
              <Routes>
                <Route path="/users/:userId" element={<UserDetail />} />
                <Route path="/photos/:userId" element={<UserPhotos refreshKey={photoKey} onContentChange={handleContentChange} />} />
                <Route path="/comments/:userId" element={<UserComments />} />
                <Route path="/users" element={<UserList loggedInUser={loggedInUser} refreshKey={listKey} />} />
                <Route path="*" element={<Navigate to={`/users/${loggedInUser._id}`} replace />} />
              </Routes>
            ) : (
              <Routes>
                <Route path="/login" element={<Login onLoginSuccess={handleLoginSuccess} />} />
                <Route path="/register" element={<Register />} />
                <Route path="*" element={<Navigate to="/login" replace />} />
              </Routes>
            )}
          </Paper>
        </Grid>
      </Grid>
      <Snackbar open={snackbar.open} autoHideDuration={4000} onClose={closeSnackbar} anchorOrigin={{ vertical: "bottom", horizontal: "center" }}>
        <Alert severity={snackbar.severity} onClose={closeSnackbar} variant="filled">{snackbar.message}</Alert>
      </Snackbar>
    </div>
  );
}

const App = () => <Router><AppContent /></Router>;
export default App;
