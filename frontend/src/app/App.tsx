import { useEffect } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { Provider } from 'react-redux';
import { store } from '@/store';
import { AppRoutes } from '@/routes/AppRoutes';
import { setCredentials, setInitializing } from '@/features/auth/authSlice';

function AuthInitializer({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const accessToken = localStorage.getItem('accessToken');
    const refreshToken = localStorage.getItem('refreshToken');
    const userData = localStorage.getItem('user');

    if (accessToken && refreshToken && userData) {
      try {
        const user = JSON.parse(userData);
        store.dispatch(setCredentials({ user, accessToken, refreshToken }));
      } catch {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('user');
        store.dispatch(setInitializing(false));
      }
    } else {
      store.dispatch(setInitializing(false));
    }
  }, []);

  return <>{children}</>;
}

export function App() {
  return (
    <Provider store={store}>
      <BrowserRouter>
        <AuthInitializer>
          <AppRoutes />
        </AuthInitializer>
      </BrowserRouter>
    </Provider>
  );
}
