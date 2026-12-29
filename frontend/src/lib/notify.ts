import { toast } from "sonner";

const SUCCESS_MS = 4000;
const ERROR_MS = 7000;

export const notify = {
  success(message: string) {
    toast.success(message, { id: message, duration: SUCCESS_MS });
  },
  error(message: string) {
    toast.error(message, { id: message, duration: ERROR_MS });
  },
};
