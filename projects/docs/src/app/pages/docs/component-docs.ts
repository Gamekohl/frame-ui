import type { ComponentDoc } from './shared/models/component-doc.model';

/** Loads the docs of one component, for example for its preview in the component index. */
export const COMPONENT_DOCS: Readonly<Record<string, () => Promise<ComponentDoc>>> = {
  accordion: () => import('./components/accordion/accordion.doc').then((m) => m.ACCORDION_DOC),
  alert: () => import('./components/alert/alert.doc').then((m) => m.ALERT_DOC),
  avatar: () => import('./components/avatar/avatar.doc').then((m) => m.AVATAR_DOC),
  badge: () => import('./components/badge/badge.doc').then((m) => m.BADGE_DOC),
  breadcrumb: () => import('./components/breadcrumb/breadcrumb.doc').then((m) => m.BREADCRUMB_DOC),
  button: () => import('./components/button/button.doc').then((m) => m.BUTTON_DOC),
  'button-group': () =>
    import('./components/button-group/button-group.doc').then((m) => m.BUTTON_GROUP_DOC),
  calendar: () => import('./components/calendar/calendar.doc').then((m) => m.CALENDAR_DOC),
  card: () => import('./components/card/card.doc').then((m) => m.CARD_DOC),
  carousel: () => import('./components/carousel/carousel.doc').then((m) => m.CAROUSEL_DOC),
  checkbox: () => import('./components/checkbox/checkbox.doc').then((m) => m.CHECKBOX_DOC),
  chip: () => import('./components/chip/chip.doc').then((m) => m.CHIP_DOC),
  collapsible: () =>
    import('./components/collapsible/collapsible.doc').then((m) => m.COLLAPSIBLE_DOC),
  combobox: () => import('./components/combobox/combobox.doc').then((m) => m.COMBOBOX_DOC),
  command: () => import('./components/command/command.doc').then((m) => m.COMMAND_DOC),
  'confirm-modal': () =>
    import('./components/confirm-modal/confirm-modal.doc').then((m) => m.CONFIRM_MODAL_DOC),
  'confirm-popover': () =>
    import('./components/confirm-popover/confirm-popover.doc').then((m) => m.CONFIRM_POPOVER_DOC),
  'context-menu': () =>
    import('./components/context-menu/context-menu.doc').then((m) => m.CONTEXT_MENU_DOC),
  'date-picker': () =>
    import('./components/date-picker/date-picker.doc').then((m) => m.DATE_PICKER_DOC),
  'drag-drop': () => import('./components/drag-drop/drag-drop.doc').then((m) => m.DRAG_DROP_DOC),
  'dropdown-menu': () =>
    import('./components/dropdown-menu/dropdown-menu.doc').then((m) => m.DROPDOWN_MENU_DOC),
  empty: () => import('./components/empty/empty.doc').then((m) => m.EMPTY_DOC),
  field: () => import('./components/field/field.doc').then((m) => m.FIELD_DOC),
  'file-upload': () =>
    import('./components/file-upload/file-upload.doc').then((m) => m.FILE_UPLOAD_DOC),
  'hover-card': () =>
    import('./components/hover-card/hover-card.doc').then((m) => m.HOVER_CARD_DOC),
  input: () => import('./components/input/input.doc').then((m) => m.INPUT_DOC),
  'input-otp': () => import('./components/input-otp/input-otp.doc').then((m) => m.INPUT_OTP_DOC),
  item: () => import('./components/item/item.doc').then((m) => m.ITEM_DOC),
  kbd: () => import('./components/kbd/kbd.doc').then((m) => m.KBD_DOC),
  menubar: () => import('./components/menubar/menubar.doc').then((m) => m.MENUBAR_DOC),
  modal: () => import('./components/modal/modal.doc').then((m) => m.MODAL_DOC),
  'navigation-menu': () =>
    import('./components/navigation-menu/navigation-menu.doc').then((m) => m.NAVIGATION_MENU_DOC),
  'number-input': () =>
    import('./components/number-input/number-input.doc').then((m) => m.NUMBER_INPUT_DOC),
  pagination: () => import('./components/pagination/pagination.doc').then((m) => m.PAGINATION_DOC),
  popover: () => import('./components/popover/popover.doc').then((m) => m.POPOVER_DOC),
  progress: () => import('./components/progress/progress.doc').then((m) => m.PROGRESS_DOC),
  'radio-group': () =>
    import('./components/radio-group/radio-group.doc').then((m) => m.RADIO_GROUP_DOC),
  resizable: () => import('./components/resizable/resizable.doc').then((m) => m.RESIZABLE_DOC),
  select: () => import('./components/select/select.doc').then((m) => m.SELECT_DOC),
  separator: () => import('./components/separator/separator.doc').then((m) => m.SEPARATOR_DOC),
  sheet: () => import('./components/sheet/sheet.doc').then((m) => m.SHEET_DOC),
  sidebar: () => import('./components/sidebar/sidebar.doc').then((m) => m.SIDEBAR_DOC),
  skeleton: () => import('./components/skeleton/skeleton.doc').then((m) => m.SKELETON_DOC),
  slider: () => import('./components/slider/slider.doc').then((m) => m.SLIDER_DOC),
  spinner: () => import('./components/spinner/spinner.doc').then((m) => m.SPINNER_DOC),
  stepper: () => import('./components/stepper/stepper.doc').then((m) => m.STEPPER_DOC),
  switch: () => import('./components/switch/switch.doc').then((m) => m.SWITCH_DOC),
  table: () => import('./components/table/table.doc').then((m) => m.TABLE_DOC),
  tabs: () => import('./components/tabs/tabs.doc').then((m) => m.TABS_DOC),
  textarea: () => import('./components/textarea/textarea.doc').then((m) => m.TEXTAREA_DOC),
  toast: () => import('./components/toast/toast.doc').then((m) => m.TOAST_DOC),
  toggle: () => import('./components/toggle/toggle.doc').then((m) => m.TOGGLE_DOC),
  tooltip: () => import('./components/tooltip/tooltip.doc').then((m) => m.TOOLTIP_DOC),
  tree: () => import('./components/tree/tree.doc').then((m) => m.TREE_DOC),
  'virtual-scroll': () =>
    import('./components/virtual-scroll/virtual-scroll.doc').then((m) => m.VIRTUAL_SCROLL_DOC),
};
