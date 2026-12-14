import React, { useEffect, useState } from "react";
import { Divider, List, ListItem, ListItemButton, ListItemText, Typography, Chip, Box, CircularProgress } from "@mui/material";
import { Link, useLocation } from "react-router-dom";
import fetchModel from "../../lib/fetchModelData";

const chipSx = (bg, hover) => ({
  bgcolor: bg, color: "#fff", fontWeight: "bold", fontSize: "0.75rem", height: 22, cursor: "pointer",
  "&:hover": { bgcolor: hover },
});

function UserList({ loggedInUser, refreshKey = 0 }) {
  const [users, setUsers] = useState([]);
  const [counts, setCounts] = useState({});
  const [loading, setLoading] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    let active = true;
    if (!loggedInUser) {
      setUsers([]);
      setCounts({});
      setLoading(false);
      return () => { active = false; };
    }
    setLoading(true);
    Promise.all([fetchModel("/user/list"), fetchModel("/user/counts").catch(() => ({ data: {} }))])
      .then(([uRes, cRes]) => {
        if (active) {
          setUsers(uRes.data || uRes || []);
          setCounts(cRes.data || cRes || {});
        }
      })
      .catch((err) => console.error("Error loading user list:", err))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [loggedInUser, pathname, refreshKey]);

  const header = (
    <>
      <Typography variant="h6" sx={{ p: 2, pb: 1, fontWeight: "bold" }}>Users</Typography>
      <Divider />
    </>
  );

  if (!loggedInUser) {
    return (
      <Box sx={{ width: "100%", bgcolor: "background.paper" }}>
        {header}
        <Typography variant="body2" color="text.secondary" sx={{ p: 2 }}>Please login to view users.</Typography>
      </Box>
    );
  }

  if (loading && users.length === 0) {
    return <Box sx={{ display: "flex", justifyContent: "center", p: 3 }}><CircularProgress size={28} /></Box>;
  }

  return (
    <Box sx={{ width: "100%", bgcolor: "background.paper" }}>
      {header}
      <List component="nav" disablePadding>
        {users.map((u) => {
          const { photoCount = 0, commentCount = 0 } = counts[u._id] || {};
          const selected = [`/users/${u._id}`, `/photos/${u._id}`, `/comments/${u._id}`].includes(pathname);
          return (
            <React.Fragment key={u._id}>
              <ListItem disablePadding sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", bgcolor: selected ? "action.selected" : "inherit" }}>
                <ListItemButton component={Link} to={`/users/${u._id}`} selected={selected} sx={{ py: 1.2, pr: 1 }}>
                  <ListItemText primary={`${u.first_name} ${u.last_name}`} primaryTypographyProps={{ fontWeight: selected ? "bold" : "normal" }} />
                </ListItemButton>
                <Box sx={{ display: "flex", gap: 0.8, alignItems: "center", pr: 1.5, flexShrink: 0 }}>
                  <Chip component={Link} to={`/photos/${u._id}`} label={photoCount} size="small" sx={chipSx("#4caf50", "#388e3c")} title={`${photoCount} photos`} />
                  <Chip component={Link} to={`/comments/${u._id}`} label={commentCount} size="small" sx={chipSx("#f44336", "#d32f2f")} title={`${commentCount} comments (click to view)`} />
                </Box>
              </ListItem>
              <Divider />
            </React.Fragment>
          );
        })}
      </List>
    </Box>
  );
}

export default UserList;
