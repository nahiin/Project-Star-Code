import styled from '@emotion/styled';

const NavEdge = styled.div(({ left, right }) => {
  if (left) {
    return {
      display: 'flex',
      alignItems: 'center',
      flexShrink: 0,
    };
  }

  if (right) {
    return {
      marginLeft: 'auto',
      padding: '0 0.75rem 0 1rem',
      display: 'flex',
      alignItems: 'center',
      flexShrink: 0,
    };
  }

  return {};
});

export default NavEdge;
