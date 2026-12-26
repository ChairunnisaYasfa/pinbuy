import React from 'react';
import {
  AppBar,
  Toolbar,
  Box,
  Typography,
  InputBase,
  Button,
  IconButton,
  Avatar,
  Tooltip,
  Menu,
  MenuItem,
  ListItemIcon,
  Divider,
} from '@mui/material';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import LogoutRoundedIcon from '@mui/icons-material/LogoutRounded';
import CloudDoneRoundedIcon from '@mui/icons-material/CloudDoneRounded';
import PinBuyLogo from './PinBuyLogo';

export default function Navbar({
  searchQuery,
  onSearchChange,
  onLogoClick,
  onAddClick,
  user,
  isAuthenticated,
  onLoginClick,
  onLogoutClick,
}) {
  const [anchorEl, setAnchorEl] = React.useState(null);
  const menuOpen = Boolean(anchorEl);

  const initials = user?.name
    ? user.name
        .split(/\s+/)
        .map((n) => n[0])
        .slice(0, 2)
        .join('')
        .toUpperCase()
    : 'U';

  return (
    <AppBar
      position="sticky"
      elevation={0}
      sx={{
        bgcolor: 'rgba(246, 242, 235, 0.78)',
        backdropFilter: 'blur(18px)',
        borderBottom: '1px solid rgba(28, 25, 23, 0.07)',
        color: '#1C1917',
        top: 0,
        zIndex: 1100,
      }}
    >
      <Toolbar
        sx={{
          maxWidth: 1400,
          width: '100%',
          mx: 'auto',
          px: { xs: 1.8, sm: 2.8, md: 3.5 },
          py: 1.1,
          gap: { xs: 1.2, sm: 2.2 },
          minHeight: { xs: 64, sm: 72 },
        }}
      >
        {/* Editorial Mixed-Typography Wordmark */}
        <Box sx={{ flexShrink: 0 }}>
          <PinBuyLogo
            size="md"
            onClick={onLogoClick}
          />
        </Box>

        {/* Glass Full-Pill Search Bar */}
        <Box
          sx={{
            flex: 1,
            maxWidth: 540,
            mx: 'auto',
            display: 'flex',
            alignItems: 'center',
            bgcolor: 'rgba(253, 251, 247, 0.78)',
            backdropFilter: 'blur(14px)',
            borderRadius: 9999,
            px: 2,
            py: 0.75,
            border: '1px solid rgba(28, 25, 23, 0.08)',
            transition: 'all 0.25s cubic-bezier(0.22, 1, 0.36, 1)',
            '&:focus-within': {
              bgcolor: '#FDFBF7',
              borderColor: 'rgba(200, 90, 50, 0.45)',
              boxShadow: '0 0 0 4px rgba(200, 90, 50, 0.08)',
            },
          }}
        >
          <SearchRoundedIcon sx={{ color: '#78716C', fontSize: 19, mr: 1 }} />
          <InputBase
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Cari pin, kategori, atau inspirasi..."
            inputProps={{ 'aria-label': 'Cari pin wishlist' }}
            sx={{
              flex: 1,
              fontFamily: `'DM Sans', sans-serif`,
              fontSize: '0.88rem',
              fontWeight: 500,
              color: '#1C1917',
              '& input::placeholder': {
                color: '#A8A29E',
                opacity: 1,
              },
            }}
          />
          {searchQuery ? (
            <IconButton
              size="small"
              onClick={() => onSearchChange('')}
              aria-label="Hapus pencarian"
              sx={{ p: 0.3, color: '#78716C', '&:hover': { color: '#1C1917' } }}
            >
              <CloseRoundedIcon sx={{ fontSize: 17 }} />
            </IconButton>
          ) : null}
        </Box>

        {/* Right Actions */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 0.8, sm: 1.2 }, flexShrink: 0 }}>
          <Button
            variant="contained"
            color="primary"
            startIcon={<AddRoundedIcon sx={{ fontSize: 18 }} />}
            onClick={onAddClick}
            sx={{
              px: { xs: 1.5, sm: 2.3 },
              py: 0.9,
              fontSize: '0.83rem',
              whiteSpace: 'nowrap',
              minWidth: 0,
              '& .MuiButton-startIcon': {
                mr: { xs: 0, sm: 0.6 },
              },
            }}
          >
            <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>
              Pin Baru
            </Box>
          </Button>

          {isAuthenticated ? (
            <>
              <Tooltip title={`Akun: ${user.name}`}>
                <Button
                  onClick={(e) => setAnchorEl(e.currentTarget)}
                  sx={{
                    p: 0.4,
                    pr: { xs: 0.4, md: 1.6 },
                    minWidth: 0,
                    bgcolor: 'rgba(255, 255, 255, 0.65)',
                    backdropFilter: 'blur(12px)',
                    border: '1px solid rgba(28, 25, 23, 0.08)',
                    color: '#1C1917',
                    borderRadius: 9999,
                    '&:hover': { bgcolor: '#FDFBF7' },
                  }}
                >
                  <Avatar
                    sx={{
                      width: 32,
                      height: 32,
                      bgcolor: '#1C1917',
                      color: '#F6F2EB',
                      fontSize: '0.76rem',
                      fontWeight: 700,
                      fontFamily: `'Plus Jakarta Sans', sans-serif`,
                    }}
                  >
                    {initials}
                  </Avatar>
                  <Typography
                    variant="body2"
                    sx={{
                      ml: 1,
                      fontFamily: `'Plus Jakarta Sans', sans-serif`,
                      fontWeight: 600,
                      fontSize: '0.82rem',
                      maxWidth: 110,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                      display: { xs: 'none', md: 'block' },
                    }}
                  >
                    {user.name}
                  </Typography>
                </Button>
              </Tooltip>
              <Menu
                anchorEl={anchorEl}
                open={menuOpen}
                onClose={() => setAnchorEl(null)}
                transformOrigin={{ horizontal: 'right', vertical: 'top' }}
                anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
                PaperProps={{ sx: { mt: 1.2, minWidth: 220 } }}
              >
                <Box sx={{ px: 2.2, py: 1.4 }}>
                  <Typography
                    sx={{
                      fontFamily: `'Plus Jakarta Sans', sans-serif`,
                      fontWeight: 700,
                      fontSize: '0.88rem',
                      color: '#1C1917',
                    }}
                    noWrap
                  >
                    {user.name}
                  </Typography>
                  <Typography variant="caption" sx={{ color: '#78716C' }} noWrap>
                    {user.email}
                  </Typography>
                </Box>
                <Divider />
                <MenuItem disabled sx={{ opacity: '0.85 !important', fontSize: '0.82rem' }}>
                  <ListItemIcon>
                    <CloudDoneRoundedIcon fontSize="small" sx={{ color: '#4D6B53' }} />
                  </ListItemIcon>
                  Sinkronisasi MySQL Aktif
                </MenuItem>
                <MenuItem
                  onClick={() => {
                    setAnchorEl(null);
                    onLogoutClick();
                  }}
                  sx={{ color: '#C85A32', fontSize: '0.84rem', fontWeight: 600 }}
                >
                  <ListItemIcon>
                    <LogoutRoundedIcon fontSize="small" sx={{ color: '#C85A32' }} />
                  </ListItemIcon>
                  Logout
                </MenuItem>
              </Menu>
            </>
          ) : (
            <Button
              variant="outlined"
              onClick={onLoginClick}
              sx={{
                px: { xs: 1.6, sm: 2.2 },
                py: 0.85,
                fontSize: '0.83rem',
                whiteSpace: 'nowrap',
              }}
            >
              Login
            </Button>
          )}
        </Box>
      </Toolbar>
    </AppBar>
  );
}
