import AuthForm from '../components/Auth/AuthForm';
import { useNavigate } from 'react-router-dom';

const RegisterPage = () => {
  const navigate = useNavigate();
  return (
    <div style={{ minHeight: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center', background: '#f3f5fc' }}>
      <AuthForm initialMode="register" onSuccess={() => navigate('/')} lang={localStorage.getItem('yalu_lang') || 'es'} />
    </div>
  );
};

export default RegisterPage;