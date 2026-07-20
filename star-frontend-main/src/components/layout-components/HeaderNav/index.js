/** @jsxImportSource @emotion/react */
import { useMemo } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Input } from 'antd';
import { SearchOutlined } from '@ant-design/icons';
import {
  TEMPLATE,
  NAV_TYPE_TOP,
  SIDE_NAV_COLLAPSED_WIDTH,
  SIDE_NAV_WIDTH,
} from 'constants/ThemeConstant';
import { toggleCollapsedNav, onMobileNavToggle } from 'store/slices/themeSlice';
import { PanelLeftOpenIcon, PanelLeftCloseIcon } from '@hugeicons/core-free-icons';
import HugeIcon from 'components/util-components/HugeIcon';
import utils from 'utils';
import Logo from '../Logo';
import NavProfile from '../NavProfile';
import Header from './Header';
import HeaderWrapper from './HeaderWrapper';
import Nav from './Nav';
import NavEdge from './NavEdge';
import NavItem from '../NavItem';
import { HeaderIconActions } from './HeaderIconActions';

export function HeaderNav(props) {
  const { isMobile } = props;

  const dispatch = useDispatch();

  const navCollapsed = useSelector((state) => state.theme.navCollapsed);
  const mobileNav = useSelector((state) => state.theme.mobileNav);
  const navType = useSelector((state) => state.theme.navType);
  const headerNavColor = useSelector((state) => state.theme.headerNavColor);
  const currentTheme = useSelector((state) => state.theme.currentTheme);

  const onToggle = () => {
    if (!isMobile) {
      dispatch(toggleCollapsedNav(!navCollapsed));
    } else {
      dispatch(onMobileNavToggle(!mobileNav));
    }
  };

  const isNavTop = navType === NAV_TYPE_TOP;
  const isDarkTheme = currentTheme === 'dark';

  const navMode = useMemo(() => {
    if (!headerNavColor) {
      return utils.getColorContrast(isDarkTheme ? '#000000' : '#ffffff');
    }
    return utils.getColorContrast(headerNavColor);
  }, [isDarkTheme, headerNavColor]);

  const navBgColor = isDarkTheme
    ? TEMPLATE.HEADER_BG_DEFAULT_COLOR_DARK
    : TEMPLATE.HEADER_BG_DEFAULT_COLOR_LIGHT;

  /** Desktop: collapsed sidebar → open icon. Mobile: drawer closed → open icon. */
  const showOpenPanelIcon = isMobile ? !mobileNav : navCollapsed;

  const getNavWidth = () => {
    if (isNavTop || isMobile) {
      return '0px';
    }
    if (navCollapsed) {
      return `${SIDE_NAV_COLLAPSED_WIDTH}px`;
    }
    return `${SIDE_NAV_WIDTH}px`;
  };

  return (
    <Header
      isDarkTheme={isDarkTheme}
      headerNavColor={headerNavColor || navBgColor}
    >
      <HeaderWrapper isNavTop={isNavTop}>
        <Logo logoType={navMode} />
        <Nav navWidth={getNavWidth()}>
          <div
            style={{
              flex: 1,
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              minWidth: 0,
              paddingLeft: 4,
              paddingRight: 8,
            }}
          >
            {isNavTop && !isMobile ? null : (
              <NavItem onClick={onToggle} mode={navMode}>
                <div className="d-flex align-items-center">
                  <HugeIcon
                    icon={showOpenPanelIcon ? PanelLeftOpenIcon : PanelLeftCloseIcon}
                    size={22}
                    color="currentColor"
                    strokeWidth={1.5}
                    className="nav-icon"
                  />
                </div>
              </NavItem>
            )}
            {!isMobile ? (
              <Input
                allowClear
                placeholder="Search users, content, tests..."
                prefix={<SearchOutlined style={{ color: '#bfbfbf' }} />}
                style={{
                  flex: 1,
                  maxWidth: 480,
                  minWidth: 200,
                  height: 40,
                  borderRadius: 10,
                }}
              />
            ) : null}
          </div>
          <NavEdge right>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <HeaderIconActions />
              <NavProfile mode={navMode} compact />
            </div>
          </NavEdge>
        </Nav>
      </HeaderWrapper>
    </Header>
  );
}

export default HeaderNav;
