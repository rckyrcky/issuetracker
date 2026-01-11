import { capitalize } from "../utils/clientUtils";

export const zodErrorMessages = {
  type: {
    email: "Email must be a valid email address.",
  },
  required: "Please enter a value.",
  unique: (attribute: string) => `Can't use this ${attribute}.`,
  min: (limit: number, attribute: string) =>
    `${capitalize(attribute)} must be at least ${limit} characters long.`,
  max: (limit: number, attribute: string) =>
    `${capitalize(attribute)} must not exceed ${limit} characters.`,
  invalid: "Ooops! Invalid value!",
};
