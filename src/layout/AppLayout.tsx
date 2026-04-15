import { AppBar, Box, Divider, Drawer, List, ListItemButton, ListItemIcon, ListItemText, Toolbar, Typography } from '@mui/material';
import GroupIcon from '@mui/icons-material/Group';
import Inventory2Icon from '@mui/icons-material/Inventory2';
import PointOfSaleIcon from '@mui/icons-material/PointOfSale';
import { NavLink, Outlet } from 'react-router-dom';

const drawerWidth = 240;

const menu = [
  { label: 'Clientes', path: '/', icon: <GroupIcon /> },
  { label: 'Produtos', path: '/produtos', icon: <Inventory2Icon /> },
  { label: 'Vendas', path: '/vendas', icon: <PointOfSaleIcon /> },
];

export function AppLayout() {
  return (
    <Box sx={{ display: 'flex' }}>
      <AppBar
        position="fixed"
        color="inherit"
        elevation={0}
        sx={{ width: { sm: `calc(100% - ${drawerWidth}px)` }, ml: { sm: `${drawerWidth}px` }, borderBottom: '1px solid #e5e7eb' }}
      >
        <Toolbar>
          <Typography variant="h6" fontWeight={700}>
            Painel de Gestão
          </Typography>
        </Toolbar>
      </AppBar>

      <Drawer
        variant="permanent"
        sx={{
          width: drawerWidth,
          flexShrink: 0,
          [`& .MuiDrawer-paper`]: {
            width: drawerWidth,
            boxSizing: 'border-box',
            borderRight: '1px solid #e5e7eb',
          },
        }}
      >
        <Toolbar>
          <Typography variant="h6" fontWeight={800} color="primary.main">
            Estudo CRUD
          </Typography>
        </Toolbar>
        <Divider />
        <List sx={{ p: 1.5 }}>
          {menu.map((item) => (
            <ListItemButton
              key={item.path}
              component={NavLink}
              to={item.path}
              sx={{ borderRadius: 2, mb: 0.5, '&.active': { backgroundColor: '#dbeafe' } }}
            >
              <ListItemIcon>{item.icon}</ListItemIcon>
              <ListItemText primary={item.label} />
            </ListItemButton>
          ))}
        </List>
      </Drawer>

      <Box component="main" sx={{ flexGrow: 1, p: 3, mt: 8 }}>
        <Outlet />
      </Box>
    </Box>
  );
}
