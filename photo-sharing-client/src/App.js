import "./App.css";

import React, { useState } from "react";
import { Grid, Paper } from "@mui/material";
import { BrowserRouter as Router, Route, Routes, Navigate } from "react-router-dom";

import TopBar from "./components/TopBar";
import UserDetail from "./components/UserDetail";
import UserList from "./components/UserList";
import UserPhotos from "./components/UserPhotos";
import UserComments from "./components/UserComments";

const App = () => {
  const [advancedFeatures, setAdvancedFeatures] = useState(false);

  return (
    <Router>
      <div>
        <Grid container spacing={2}>
          <Grid item xs={12}>
            <TopBar
              advancedFeatures={advancedFeatures}
              onToggleAdvancedFeatures={setAdvancedFeatures}
            />
          </Grid>
          <div className="main-topbar-buffer" />
          <Grid item sm={3} xs={12}>
            <Paper className="main-grid-item" elevation={2}>
              <UserList advancedFeatures={advancedFeatures} />
            </Paper>
          </Grid>
          <Grid item sm={9} xs={12}>
            <Paper className="main-grid-item" elevation={2}>
              <Routes>
                <Route path="/users/:userId" element={<UserDetail />} />
                <Route
                  path="/photos/:userId"
                  element={<UserPhotos advancedFeatures={advancedFeatures} />}
                />
                <Route path="/comments/:userId" element={<UserComments />} />
                <Route
                  path="/users"
                  element={<UserList advancedFeatures={advancedFeatures} />}
                />
                <Route path="/" element={<Navigate to="/users" replace />} />
              </Routes>
            </Paper>
          </Grid>
        </Grid>
      </div>
    </Router>
  );
};

export default App;
