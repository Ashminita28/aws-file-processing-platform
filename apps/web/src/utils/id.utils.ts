let counter = 0;


export const createLocalId = (): string => {
  counter += 1;
  return `${Date.now().toString(36)}-${counter}`;
};
