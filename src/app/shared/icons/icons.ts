/**
 * Central registry of FontAwesome icons actually used by the app.
 *
 * Importing icons individually (rather than the whole free-solid-svg-icons
 * package or using <fa-icon-library> global registration) keeps the app
 * tree-shakeable: only these specific icon definitions end up in the bundle.
 */
export {
  faBars,
  faBuilding,
  faDoorOpen,
  faCalendarDays,
  faChartColumn,
  faSun,
  faMoon,
  faCalendarXmark,
  faXmark,
  faTriangleExclamation,
  faInbox,
} from '@fortawesome/free-solid-svg-icons';
