import React from 'react';
import { Typography } from 'antd';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import LoginForm from '../../components/LoginForm';
import { AUTH_PREFIX_PATH } from 'configs/AppConfig';
import { onLocaleChange } from 'store/slices/themeSlice';
import i18n from 'lang';
import './LoginPage.css';

const { Title, Text } = Typography;

const LOGIN_HERO_IMAGE = `${process.env.PUBLIC_URL || ''}/img/login-bg.webp`;

function BrandMark({ currentTheme }) {
  const logoFile = currentTheme === 'dark' ? 'logo-white.png' : 'logo.png';
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-start', marginBottom: 26 }}>
      <img
        src={`${process.env.PUBLIC_URL || ''}/img/${logoFile}`}
        alt="Star School"
        style={{ height: 52, width: 'auto', maxWidth: '100%', objectFit: 'contain', objectPosition: 'left center' }}
      />
    </div>
  );
}

function Login() {
  const dispatch = useDispatch();
  const locale = useSelector((state) => state.theme.locale);
  const currentTheme = useSelector((state) => state.theme.currentTheme);

  return (
    <div className="login-split-root">
      <div className="login-split-row">
        <section
          className="login-hero"
          style={{ backgroundImage: `url(${LOGIN_HERO_IMAGE})` }}
          aria-label="Learning community"
        >
          <div className="login-hero-gradient" />
          <div className="login-hero-copy">
            <Title level={2} style={{ color: '#fff', margin: 0, fontWeight: 700, fontSize: 'clamp(1.35rem, 3vw, 1.85rem)', lineHeight: 1.25 }}>
              Begin Your Success Story
            </Title>
            <Text style={{ color: 'rgba(255,255,255,0.92)', fontSize: 'clamp(0.9rem, 2vw, 1.05rem)', display: 'block', marginTop: 12, lineHeight: 1.55, maxWidth: 420 }}>
              Join thousands of students and expert teachers in Star School&apos;s learning community
            </Text>
          </div>
        </section>

        <section className="login-form-panel">
          <div className="login-form-inner">
            <BrandMark currentTheme={currentTheme} />

            <Title
              level={3}
              style={{
                margin: '0 0 10px',
                textAlign: 'left',
                color: '#1a1a1a',
                fontWeight: 700,
                fontSize: 28,
                lineHeight: 1.2,
              }}
            >
              Join Star School!
            </Title>
            <Text style={{ display: 'block', textAlign: 'left', color: '#6b7280', fontSize: 16, marginBottom: 28, lineHeight: 1.5 }}>
              Create your account to start learning today
            </Text>

            <LoginForm />

            <p style={{ textAlign: 'center', marginTop: 20, marginBottom: 0, fontSize: 15, color: '#4b5563' }}>
              Don&apos;t have an account?{' '}
              <Link to={`${AUTH_PREFIX_PATH}/register`} className="login-signup-link">
                Sign Up
              </Link>
            </p>

            <div className="login-lang">
              <div className="login-lang-pill" role="group" aria-label="Language">
                <button
                  type="button"
                  className={`login-lang-btn${locale === 'en' ? ' login-lang-btn-active' : ''}`}
                  onClick={() => {
                    dispatch(onLocaleChange('en'));
                    i18n.changeLanguage('en');
                  }}
                >
                  English
                </button>
                <button
                  type="button"
                  className={`login-lang-btn${locale === 'bn' ? ' login-lang-btn-active' : ''}`}
                  onClick={() => {
                    dispatch(onLocaleChange('bn'));
                    i18n.changeLanguage('bn');
                  }}
                >
                  বাংলা
                </button>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

export default Login;
