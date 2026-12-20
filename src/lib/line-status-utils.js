export const LINE_STATUS = {
  INACTIVE: 0,
  ACTIVE: 1,
  SUSPENDED: 2,
};

export function isLineSuspended(line) {
  return Number(line?.active) === LINE_STATUS.SUSPENDED;
}

export function isLineActive(line) {
  return Number(line?.active ?? LINE_STATUS.ACTIVE) === LINE_STATUS.ACTIVE;
}
