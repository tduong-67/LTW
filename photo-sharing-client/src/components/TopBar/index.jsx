import React, { useEffect, useState } from "react";
import {
  AppBar,
  Toolbar,
  Typography,
  Box,
  FormControlLabel,
  Checkbox,
} from "@mui/material";
import { useLocation } from "react-router-dom";
import fetchModel from "../../lib/fetchModelData";
import "./styles.css";

/**
 * TopBar component:
 * - Left side: App name / Student name
 * - Right side: Context of current view (User Name, Photos of ..., Comments of ...)
 * - Checkbox to toggle Advanced Features (Stepper)
 * - Version from /test/info
 */
function TopBar({ advancedFeatures, onToggleAdvancedFeatures }) {
  const location = useLocation();
  const [contextText, setContextText] = useState("");
  const [version, setVersion] = useState("");

  useEffect(() => {
    fetchModel("/test/info")
      .then((res) => {
        const info = res.data || res;
        if (info && info.version) {
          setVersion(`v${info.version}`);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const path = location.pathname;
    const parts = path.split("/").filter(Boolean);

    if (parts.length >= 2) {
      const routeType = parts[0];
      const userId = parts[1];

      fetchModel(`/user/${userId}`)
        .then((res) => {
          const user = res.data || res;
          const fullName = user ? `${user.first_name} ${user.last_name}` : "";
          if (routeType === "photos") {
            setContextText(`Photos of ${fullName}`);
          } else if (routeType === "comments") {
            setContextText(`Comments of ${fullName}`);
          } else if (routeType === "users") {
            setContextText(fullName);
          } else {
            setContextText("");
          }
        })
        .catch(() => {
          setContextText("");
        });
    } else if (parts[0] === "users") {
      setContextText("User List");
    } else {
      setContextText("");
    }
  }, [location.pathname]);

  return (
    <AppBar position="static" color="primary">
      <Toolbar sx={{ display: "flex", justifyContent: "space-between" }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
          <Typography variant="h6" component="div" sx={{ fontWeight: "bold" }}>
            Đàm Thái Dương
          </Typography>

          <FormControlLabel
            control={
              <Checkbox
                checked={advancedFeatures}
                onChange={(e) => onToggleAdvancedFeatures(e.target.checked)}
                sx={{ color: "white", "&.Mui-checked": { color: "#90caf9" } }}
                size="small"
              />
            }
            label={
              <Typography variant="body2" sx={{ color: "white" }}>
                Enable Advanced Features
              </Typography>
            }
          />
        </Box>

        <Typography variant="h6" component="div">
          {contextText}
        </Typography>
      </Toolbar>
    </AppBar>
  );
}

export default TopBar;
