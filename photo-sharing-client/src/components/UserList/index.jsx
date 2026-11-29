import React, { useEffect, useState } from "react";
import {
  Divider,
  List,
  ListItemButton,
  ListItemText,
  Typography,
  Chip,
  Box,
  CircularProgress,
} from "@mui/material";
import { Link, useLocation } from "react-router-dom";
import fetchModel from "../../lib/fetchModelData";
import "./styles.css";

/**
 * UserList component: Displays navigation list of users
 * Includes Problem 1/2 requirements + Extra Credit count bubbles:
 * - Green bubble: count of photos user has in the system
 * - Red bubble: count of comments user has authored
 * Clicking on comment count bubble navigates to /comments/:userId
 */
function UserList({ advancedFeatures = false }) {
  const [users, setUsers] = useState([]);
  const [counts, setCounts] = useState({});
  const [loading, setLoading] = useState(true);
  const location = useLocation();

  useEffect(() => {
    let isMounted = true;
    setLoading(true);

    Promise.all([
      fetchModel("/user/list"),
      fetchModel("/user/counts").catch(() => ({ data: {} })),
    ])
      .then(([usersRes, countsRes]) => {
        if (isMounted) {
          setUsers(usersRes.data || usersRes || []);
          setCounts(countsRes.data || countsRes || {});
          setLoading(false);
        }
      })
      .catch((err) => {
        console.error("Error loading user list:", err);
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [location.pathname]);

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", p: 3 }}>
        <CircularProgress size={28} />
      </Box>
    );
  }

  return (
    <Box sx={{ width: "100%", bgcolor: "background.paper" }}>
      <Typography variant="h6" sx={{ p: 2, pb: 1, fontWeight: "bold" }}>
        Users
      </Typography>
      <Divider />
      <List component="nav" disablePadding>
        {users.map((item) => {
          const userCounts = counts[item._id] || { photoCount: 0, commentCount: 0 };
          const isSelected =
            location.pathname === `/users/${item._id}` ||
            location.pathname === `/photos/${item._id}` ||
            location.pathname === `/comments/${item._id}`;

          return (
            <React.Fragment key={item._id}>
              <ListItemButton
                component={Link}
                to={`/users/${item._id}`}
                selected={isSelected}
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  py: 1.2,
                }}
              >
                <ListItemText
                  primary={`${item.first_name} ${item.last_name}`}
                  primaryTypographyProps={{
                    fontWeight: isSelected ? "bold" : "normal",
                  }}
                />

                {/* Extra Credit Count Bubbles */}
                <Box
                  sx={{ display: "flex", gap: 0.8, alignItems: "center" }}
                  onClick={(e) => e.stopPropagation()}
                >
                  {/* Green Bubble: Photo Count */}
                  <Chip
                    component={Link}
                    to={`/photos/${item._id}`}
                    label={userCounts.photoCount}
                    size="small"
                    sx={{
                      backgroundColor: "#4caf50",
                      color: "#fff",
                      fontWeight: "bold",
                      fontSize: "0.75rem",
                      height: 22,
                      cursor: "pointer",
                      "&:hover": { backgroundColor: "#388e3c" },
                    }}
                    title={`${userCounts.photoCount} photos`}
                  />

                  {/* Red Bubble: Comment Count -> Navigates to user comments view */}
                  <Chip
                    component={Link}
                    to={`/comments/${item._id}`}
                    label={userCounts.commentCount}
                    size="small"
                    sx={{
                      backgroundColor: "#f44336",
                      color: "#fff",
                      fontWeight: "bold",
                      fontSize: "0.75rem",
                      height: 22,
                      cursor: "pointer",
                      "&:hover": { backgroundColor: "#d32f2f" },
                    }}
                    title={`${userCounts.commentCount} comments (click to view)`}
                  />
                </Box>
              </ListItemButton>
              <Divider />
            </React.Fragment>
          );
        })}
      </List>
    </Box>
  );
}

export default UserList;
