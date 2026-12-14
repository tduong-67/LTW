import React, { useState } from "react";
import { Box, Card, CardContent, Typography, TextField, Button, Alert, Divider, Grid } from "@mui/material";
import { Link } from "react-router-dom";
import { postModel } from "../../lib/fetchModelData";

const INITIAL = {
  login_name: "", password: "", confirmPassword: "",
  first_name: "", last_name: "", location: "", occupation: "", description: "",
};

const FIELDS = [
  { name: "login_name", label: "Login Name", required: true, sm: 6, autoComplete: "off" },
  { name: "occupation", label: "Occupation", sm: 6 },
  { name: "first_name", label: "First Name", required: true, sm: 6 },
  { name: "last_name", label: "Last Name", required: true, sm: 6 },
  { name: "password", label: "Password", type: "password", required: true, sm: 6, autoComplete: "new-password" },
  { name: "confirmPassword", label: "Verify Password", type: "password", required: true, sm: 6, autoComplete: "new-password" },
  { name: "location", label: "Location" },
  { name: "description", label: "Description", multiline: true, rows: 2 },
];

const REQUIRED = [
  ["login_name", "Login name is required."],
  ["first_name", "First name is required."],
  ["last_name", "Last name is required."],
  ["password", "Password is required."],
];

function Register() {
  const [form, setForm] = useState(INITIAL);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const onChange = (field) => (e) => setForm((p) => ({ ...p, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const missing = REQUIRED.find(([k]) => !form[k].trim());
    if (missing) return setError(missing[1]);
    if (form.password !== form.confirmPassword) {
      return setError("Passwords do not match. Please verify both password fields.");
    }

    setSubmitting(true);
    try {
      const { confirmPassword, ...rest } = form;
      const payload = Object.fromEntries(
        Object.entries(rest).map(([k, v]) => [k, k === "password" ? v : v.trim()])
      );
      await postModel("/user", payload, { notifyOn401: false });
      setForm(INITIAL);
      setSuccess("Registration successful! You can now log in using your new account.");
    } catch (err) {
      setError(err.message || "Registration failed. Please check your inputs.");
    } finally {
      setSubmitting(false);
    }
  };

  const mismatch = form.confirmPassword.length > 0 && form.password !== form.confirmPassword;

  return (
    <Box sx={{ p: 2, maxWidth: 600, mx: "auto" }}>
      <Card variant="outlined" sx={{ borderRadius: 2 }}>
        <CardContent>
          <Typography variant="h5" component="h1" gutterBottom sx={{ fontWeight: "bold" }}>
            Register New User
          </Typography>
          <Divider sx={{ mb: 2 }} />
          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
          {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}
          <Box component="form" onSubmit={handleSubmit} noValidate>
            <Grid container spacing={2}>
              {FIELDS.map(({ name, sm, ...props }) => (
                <Grid item xs={12} sm={sm} key={name}>
                  <TextField
                    {...props}
                    fullWidth
                    value={form[name]}
                    onChange={onChange(name)}
                    {...(name === "confirmPassword" && {
                      error: mismatch,
                      helperText: mismatch ? "Passwords do not match" : "",
                    })}
                  />
                </Grid>
              ))}
              <Grid item xs={12} sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 1 }}>
                <Button type="submit" variant="contained" color="secondary" disabled={submitting}>
                  {submitting ? "Registering..." : "Register Me"}
                </Button>
                <Button component={Link} to="/login" variant="text" sx={{ textTransform: "none" }}>
                  Already have an account? Log in
                </Button>
              </Grid>
            </Grid>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
}

export default Register;
