const DEFAULT_BAR_INFO_VARIANT = "danger";

const BAR_INFO_VARIANTS = {
  danger: {
    containerClass: "bg-danger-subtle border-danger-subtle",
    titleClass: "text-danger",
    messageClass: "text-danger-emphasis",
    iconClass: "bi-exclamation-triangle-fill",
  },
  warning: {
    containerClass: "bg-warning-subtle border-warning-subtle",
    titleClass: "text-warning-emphasis",
    messageClass: "text-warning-emphasis",
    iconClass: "bi-exclamation-circle-fill",
  },
  info: {
    containerClass: "bg-info-subtle border-info-subtle",
    titleClass: "text-info-emphasis",
    messageClass: "text-info-emphasis",
    iconClass: "bi-info-circle-fill",
  },
  primary: {
    containerClass: "bg-primary-subtle border-primary-subtle",
    titleClass: "text-primary-emphasis",
    messageClass: "text-primary-emphasis",
    iconClass: "bi-megaphone-fill",
  },
  success: {
    containerClass: "bg-success-subtle border-success-subtle",
    titleClass: "text-success-emphasis",
    messageClass: "text-success-emphasis",
    iconClass: "bi-check-circle-fill",
  },
  secondary: {
    containerClass: "bg-secondary-subtle border-secondary-subtle",
    titleClass: "text-secondary-emphasis",
    messageClass: "text-secondary-emphasis",
    iconClass: "bi-bell-fill",
  },
};

function getBarInfoVariant(variant) {
  if (variant && Object.prototype.hasOwnProperty.call(BAR_INFO_VARIANTS, variant)) {
    return {
      name: variant,
      ...BAR_INFO_VARIANTS[variant],
    };
  }
  return {
    name: DEFAULT_BAR_INFO_VARIANT,
    ...BAR_INFO_VARIANTS[DEFAULT_BAR_INFO_VARIANT],
  };
}

export {
  DEFAULT_BAR_INFO_VARIANT,
  BAR_INFO_VARIANTS,
  getBarInfoVariant,
};
