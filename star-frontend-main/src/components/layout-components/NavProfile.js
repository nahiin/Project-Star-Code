import React, { useMemo, useState } from 'react';
import { Dropdown, Avatar, Typography } from 'antd';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import styled from '@emotion/styled';
import HugeIcon from 'components/util-components/HugeIcon';
import {
  UserIcon,
  Logout01Icon,
  Shield01Icon,
} from '@hugeicons/core-free-icons';
import { signOut } from 'store/slices/authSlice';
import { APP_PREFIX_PATH } from 'configs/AppConfig';
import { getUserRoleDisplay, readStoredAuthUser } from 'utils/authUser';
import { FONT_WEIGHT, MEDIA_QUERIES, SPACER } from 'constants/ThemeConstant';
import NavItem from './NavItem';

const { Text } = Typography;

const GOLD = '#DE9814';
const ROLE_BADGE_BG = '#FFF9F0';

const Profile = styled.div(() => ({
  display: 'flex',
  alignItems: 'center',
}));

const UserInfo = styled('div')`
  padding-left: ${SPACER[2]};

  @media ${MEDIA_QUERIES.MOBILE} {
    display: none;
  }
`;

const Name = styled.div(() => ({
  fontWeight: FONT_WEIGHT.SEMIBOLD,
}));

const Title = styled.span(() => ({
  opacity: 0.8,
}));

function getInitials(name, email) {
  if (name) {
    const parts = name.trim().split(/\s+/);
    return parts
      .map((part) => part[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  }
  if (email) return email[0].toUpperCase();
  return 'U';
}

function menuRowStyle() {
  return {
    width: '100%',
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    padding: '12px 16px',
    border: 'none',
    background: 'transparent',
    cursor: 'pointer',
    textAlign: 'left',
    fontFamily: 'inherit',
    fontSize: 14,
    color: '#262626',
  };
}

export function NavProfile({ mode, compact }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const userFromStore = useSelector((state) => state.auth.user);
  const [open, setOpen] = useState(false);

  const user = userFromStore ?? readStoredAuthUser();

  const displayName = user?.name || '';
  const displayEmail = user?.email || '';
  const roleLabel = useMemo(() => getUserRoleDisplay(user), [user]);
  const initials = getInitials(user?.name, user?.email);

  const handleSignOut = () => {
    setOpen(false);
    dispatch(signOut());
  };

  const handleMyProfile = () => {
    setOpen(false);
    if (user?.id) {
      navigate(`${APP_PREFIX_PATH}/users/${user.id}/details`);
    }
  };

  const profilePanel = (
    <div
      style={{
        width: 300,
        maxWidth: 'calc(100vw - 32px)',
        background: '#fff',
        borderRadius: 12,
        border: '1px solid #0000000F',
        boxShadow: '0 6px 16px rgba(0, 0, 0, 0.08)',
        overflow: 'hidden',
      }}
    >
      <div style={{ padding: '16px 16px 14px' }}>
        <Text strong style={{ display: 'block', fontSize: 16, color: '#262626', lineHeight: 1.35 }}>
          {displayName}
        </Text>
        <Text type="secondary" style={{ display: 'block', fontSize: 13, marginTop: 4 }}>
          {displayEmail}
        </Text>
      </div>

      <div style={{ borderTop: '1px solid #f0f0f0', padding: '12px 16px 14px' }}>
        <Text type="secondary" style={{ display: 'block', fontSize: 13, marginBottom: 10 }}>
          Current Role
        </Text>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            padding: '10px 12px',
            borderRadius: 10,
            background: ROLE_BADGE_BG,
          }}
        >
          <HugeIcon icon={Shield01Icon} size={18} color={GOLD} strokeWidth={1.5} />
          <Text style={{ fontSize: 14, fontWeight: 600, color: GOLD }}>
            {roleLabel || '—'}
          </Text>
        </div>
      </div>

      <div style={{ borderTop: '1px solid #f0f0f0' }}>
        <button
          type="button"
          onClick={handleMyProfile}
          style={menuRowStyle()}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = '#fafafa';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'transparent';
          }}
        >
          <HugeIcon icon={UserIcon} size={20} color="#595959" strokeWidth={1.5} />
          <span>My Profile</span>
        </button>
      </div>

      <div style={{ borderTop: '1px solid #f0f0f0' }}>
        <button
          type="button"
          onClick={handleSignOut}
          style={menuRowStyle()}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = '#fafafa';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'transparent';
          }}
        >
          <HugeIcon icon={Logout01Icon} size={20} color="#595959" strokeWidth={1.5} />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  const avatarTrigger = (
    <button
      type="button"
      aria-label="User menu"
      aria-expanded={open}
      style={{
        border: open ? `2px solid ${GOLD}` : '2px solid transparent',
        borderRadius: '50%',
        padding: 2,
        background: 'transparent',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        lineHeight: 0,
      }}
      onMouseEnter={(e) => {
        if (!open) e.currentTarget.style.background = 'rgba(0, 0, 0, 0.04)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.background = 'transparent';
      }}
    >
      <Avatar size={36} style={{ backgroundColor: '#f5f5f5', color: '#595959' }}>
        {initials}
      </Avatar>
    </button>
  );

  return (
    <Dropdown
      placement="bottomRight"
      trigger={['click']}
      open={open}
      onOpenChange={setOpen}
      dropdownRender={() => profilePanel}
    >
      {compact ? (
        avatarTrigger
      ) : (
        <NavItem mode={mode}>
          <Profile>
            {avatarTrigger}
            <UserInfo className="profile-text">
              <Name>{displayName}</Name>
              <Title>{displayEmail}</Title>
            </UserInfo>
          </Profile>
        </NavItem>
      )}
    </Dropdown>
  );
}

export default NavProfile;
