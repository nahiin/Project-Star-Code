import styled from '@emotion/styled';

const Nav = styled.div(({ navWidth }) => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'flex-start',
  position: 'relative',
  transition: 'all .2s ease',
  width: `calc(100% - ${navWidth})`,
}));

export default Nav;
