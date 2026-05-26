import { Outlet } from 'react-router-dom';
import PropTypes from 'prop-types';
import Header from './Header';
import Footer from './Footer';

const MainLayout = ({ user, cartCount, onLogout, openAuthModal }) => {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50 text-gray-900" id="app-wrapper">
      
      <Header
        user={user}
        cartCount={cartCount}
        onLogout={onLogout}
        openAuthModal={openAuthModal}
      />
      
      <div className="flex-1 flex flex-col">
        <Outlet />
      </div>

      <Footer />
    </div>
  );
};

MainLayout.propTypes = {
  user: PropTypes.shape({ displayName: PropTypes.string }),
  cartCount: PropTypes.number,
  onLogout: PropTypes.func,
  openAuthModal: PropTypes.func,
};

MainLayout.defaultProps = {
  user: null,
  cartCount: 0,
  onLogout: () => {},
  openAuthModal: () => {},
};

export default MainLayout;