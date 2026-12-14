import React from "react";
import { Typography, Card, CardContent, CardActions, Button, Box, Divider } from "@mui/material";
import { useParams, Link } from "react-router-dom";
import fetchModel, { useFetch, renderStatus } from "../../lib/fetchModelData";

function UserDetail() {
  const { userId } = useParams();
  const { data: user, loading, error } = useFetch(
    () => fetchModel(`/user/${userId}`).then((r) => r.data || r),
    [userId]
  );

  const status = renderStatus(loading, error || (!user && "User not found"));
  if (status) return status;

  return (
    <Box sx={{ p: 2 }}>
      <Card variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
        <CardContent>
          <Typography variant="h4" component="h1" gutterBottom sx={{ fontWeight: "bold" }}>
            {user.first_name} {user.last_name}
          </Typography>
          <Divider sx={{ my: 1.5 }} />
          {[["Occupation", user.occupation], ["Location", user.location], ["Description", user.description]].map(([label, val]) => (
            <Box sx={{ mb: 1.5 }} key={label}>
              <Typography variant="subtitle2" color="text.secondary">{label}</Typography>
              <Typography variant="body1">{val || "N/A"}</Typography>
            </Box>
          ))}
        </CardContent>
        <CardActions sx={{ px: 2, pb: 2 }}>
          <Button component={Link} to={`/photos/${user._id}`} variant="contained">View Photos</Button>
        </CardActions>
      </Card>
    </Box>
  );
}

export default UserDetail;
