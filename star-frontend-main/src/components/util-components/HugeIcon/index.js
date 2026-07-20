import React from 'react';
import { HugeiconsIcon } from '@hugeicons/react';

/**
 * Application-wide Hugeicons wrapper with consistent defaults.
 * Use this instead of HugeiconsIcon directly for uniform size, color, and stroke.
 *
 * @example
 * import HugeIcon from 'components/util-components/HugeIcon';
 * import { Search01Icon } from '@hugeicons/core-free-icons';
 * <HugeIcon icon={Search01Icon} />
 * <HugeIcon icon={Search01Icon} size={20} />
 */
const HugeIcon = React.forwardRef((props, ref) => {
  const {
    size = 20,
    color = 'currentColor',
    strokeWidth = 1.5,
    ...rest
  } = props;

  return (
    <HugeiconsIcon
      ref={ref}
      size={size}
      color={color}
      strokeWidth={strokeWidth}
      {...rest}
    />
  );
});

HugeIcon.displayName = 'HugeIcon';

export default HugeIcon;
export { HugeiconsIcon } from '@hugeicons/react';
