import {useEffect} from 'react';
import MainLayout from './components/layout/MainLayout';
import {startApp} from './app/startApp';

export default function App() {
  useEffect(() => startApp(), []);
  return <MainLayout />;
}
