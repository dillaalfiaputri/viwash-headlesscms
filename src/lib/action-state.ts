export type ActionState<T = unknown> = {
  success: boolean;
  message?: string;
  fieldErrors?: Record<string, string[]>;
  data?: T;
};

export const initialActionState: ActionState = {
  success: false,
};
