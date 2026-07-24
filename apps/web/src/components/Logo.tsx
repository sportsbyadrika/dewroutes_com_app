import { Box, Typography } from '@mui/material';

/** DewRoute wordmark + droplet-route glyph, matching the marketing brand. */
export function Logo({ color = '#0d1b2a' }: { color?: string }) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
      <Box
        sx={{
          width: 34,
          height: 34,
          borderRadius: '10px',
          background: 'linear-gradient(135deg,#0f766e,#16a34a)',
          display: 'grid',
          placeItems: 'center',
        }}
      >
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none">
          <path
            d="M4 15c3-6 5-9 8-9 2 0 3 1.5 3 3 0 2.5-3 4-6 4-2 0-3 .8-3 2 0 1.4 1.2 2 3 2 3 0 5-2 7-6"
            stroke="#fff"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      </Box>
      <Typography sx={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontWeight: 800, fontSize: 20, color }}>
        DewRoute
      </Typography>
    </Box>
  );
}
