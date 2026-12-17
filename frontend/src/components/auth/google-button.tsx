import { buttonStyles } from "@/components/ui/button";
import { T } from "@/i18n/t";

export function GoogleButton() {
  return (
    <a
      href={`${process.env.NEXT_PUBLIC_API_URL}/auth/google`}
      className={buttonStyles({ variant: "secondary", fullWidth: true })}
    >
      <T k="auth.google" />
    </a>
  );
}
