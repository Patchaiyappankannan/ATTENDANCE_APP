import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { ThemeProvider, createTheme, CssBaseline } from '@mui/material';
import App from './App.jsx';
import { AuthProvider } from './auth/AuthContext.jsx';

const theme = createTheme({
  palette: { primary: { main: '#1e5eff' }, background: { default: '#f4f6fa' } },
  shape: { borderRadius: 10 },
  typography: { fontFamily: 'Inter, Roboto, Arial, sans-serif' },
});

ReactDOM.createRoot(document.getElementById('root')).render(
  <ThemeProvider theme={theme}>
    <CssBaseline />
    <BrowserRouter>
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
  </ThemeProvider>
);
