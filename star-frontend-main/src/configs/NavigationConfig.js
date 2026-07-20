import React from 'react';
import HugeIcon from 'components/util-components/HugeIcon';
import {
  DashboardSquare01Icon,
  UserIcon,
  CreditCardIcon,
  Bookshelf01Icon,
  ChatQuestion01Icon,
  Award04Icon,
  BarChartIcon,
  Settings01Icon,
  File01Icon,
  Analytics01Icon,
} from '@hugeicons/core-free-icons';
import { APP_PREFIX_PATH } from 'configs/AppConfig';

function navIcon(svg) {
  function Icon(props) {
    return <HugeIcon icon={svg} {...props} />;
  }
  Icon.displayName = 'NavIcon';
  return Icon;
}

/** Static side navigation (Hugeicons). Keys align with `RoutesConfig` where routes exist. */
const navigationConfig = [
  {
    key: 'dashboard.default',
    path: `${APP_PREFIX_PATH}/dashboards`,
    title: 'sidenav.dashboard',
    icon: navIcon(DashboardSquare01Icon),
    breadcrumb: false,
    submenu: [],
  },
  {
    key: 'users',
    path: `${APP_PREFIX_PATH}/users`,
    title: 'sidenav.userManagement',
    icon: navIcon(UserIcon),
    breadcrumb: false,
    submenu: [],
  },
  {
    key: 'subscriptions',
    path: `${APP_PREFIX_PATH}/subscriptions`,
    title: 'sidenav.subscriptionManagement',
    icon: navIcon(CreditCardIcon),
    breadcrumb: false,
    submenu: [],
  },
  {
    key: 'subjects',
    path: `${APP_PREFIX_PATH}/subjects`,
    title: 'sidenav.contentManagement',
    icon: navIcon(Bookshelf01Icon),
    breadcrumb: false,
    submenu: [],
  },
  {
    key: 'assessments',
    path: '',
    title: 'sidenav.assessments',
    icon: navIcon(ChatQuestion01Icon),
    breadcrumb: false,
    submenu: [
      {
        key: 'assessments-quizzes',
        path: `${APP_PREFIX_PATH}/assessments/quizzes`,
        title: 'sidenav.assessments.quizzes',
        icon: navIcon(File01Icon),
        breadcrumb: false,
        submenu: [],
      },
      {
        key: 'assessments-exams',
        path: `${APP_PREFIX_PATH}/assessments/exams`,
        title: 'sidenav.assessments.exams',
        icon: navIcon(File01Icon),
        breadcrumb: false,
        submenu: [],
      },
    ],
  },
  {
    key: 'premium',
    path: '',
    title: 'sidenav.premiumFeatures',
    icon: navIcon(Award04Icon),
    breadcrumb: false,
    submenu: [
      {
        key: 'premium-content',
        path: `${APP_PREFIX_PATH}/premium/content`,
        title: 'sidenav.premiumFeatures.content',
        icon: navIcon(Award04Icon),
        breadcrumb: false,
        submenu: [],
      },
      {
        key: 'premium-badges',
        path: `${APP_PREFIX_PATH}/premium/badges`,
        title: 'sidenav.premiumFeatures.badges',
        icon: navIcon(Award04Icon),
        breadcrumb: false,
        submenu: [],
      },
    ],
  },
  {
    key: 'analytics',
    path: '',
    title: 'sidenav.analyticsReports',
    icon: navIcon(BarChartIcon),
    breadcrumb: false,
    submenu: [
      {
        key: 'analytics-overview',
        path: `${APP_PREFIX_PATH}/analytics/overview`,
        title: 'sidenav.analyticsReports.overview',
        icon: navIcon(Analytics01Icon),
        breadcrumb: false,
        submenu: [],
      },
      {
        key: 'analytics-reports',
        path: `${APP_PREFIX_PATH}/analytics/reports`,
        title: 'sidenav.analyticsReports.reports',
        icon: navIcon(BarChartIcon),
        breadcrumb: false,
        submenu: [],
      },
    ],
  },
  {
    key: 'settings',
    path: '',
    title: 'sidenav.settings',
    icon: navIcon(Settings01Icon),
    breadcrumb: false,
    submenu: [
      {
        key: 'settings-general',
        path: `${APP_PREFIX_PATH}/settings/general`,
        title: 'sidenav.settings.general',
        icon: navIcon(Settings01Icon),
        breadcrumb: false,
        submenu: [],
      },
      {
        key: 'roles-permissions',
        path: `${APP_PREFIX_PATH}/roles-permissions`,
        title: 'sidenav.settings.rolesPermissions',
        icon: navIcon(Settings01Icon),
        breadcrumb: false,
        submenu: [],
      },
    ],
  },
];

export default navigationConfig;
