import React, { useState } from "react";
import { Box, Card, CardContent, Typography, TextField, Button, Alert, Divider } from "@mui/material";
import { Link } from "react-router-dom";
import { postModel } from "../../lib/fetchModelData";

function Login({ onLoginSuccess }) {
  const [form, setForm] = useState({ login_name: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const onChange = (field) => (e) => setForm((p) => ({ ...p, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const login_name = form.login_name.trim();
    if (!login_name) return setError("Please enter your login name.");
    if (!form.password) return setError("Please enter your password.");

    setSubmitting(true);
    try {
      const { data } = await postModel("/admin/login", { login_name, password: form.password }, { notifyOn401: false });
      onLoginSuccess?.(data);
    } catch (err) {
      setError(err.message || "Login failed. Please check your credentials.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box sx={{ p: 2, maxWidth: 440, mx: "auto" }}>
      <Card variant="outlined" sx={{ borderRadius: 2 }}>
        <CardContent>
          <Typography variant="h5" component="h1" gutterBottom sx={{ fontWeight: "bold" }}>
            Login
          </Typography>
          <Divider sx={{ mb: 2 }} />
          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
          <Box component="form" onSubmit={handleSubmit} noValidate sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
            <TextField label="Login Name" fullWidth required value={form.login_name} onChange={onChange("login_name")} autoComplete="username" />
            <TextField label="Password" type="password" fullWidth required value={form.password} onChange={onChange("password")} autoComplete="current-password" />
            <Button type="submit" variant="contained" fullWidth size="large" disabled={submitting}>
              {submitting ? "Logging in..." : "Login"}
            </Button>
          </Box>
          <Divider sx={{ my: 2.5 }} />
          <Box sx={{ textAlign: "center" }}>
            <Button
              component={Link}
              to="/register"
              variant="contained"
              size="large"
              sx={{ bgcolor: "#42b72a", "&:hover": { bgcolor: "#36a420" }, fontWeight: "bold", textTransform: "none" }}
            >
              Create New Account
            </Button>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
}

export default Login;
