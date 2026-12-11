import { buttonStyles } from '@/components/ui/button';

export function GoogleButton() {
  return (
    <a
      href={`${process.env.NEXT_PUBLIC_API_URL}/auth/google`}
      className={buttonStyles({ variant: 'secondary', fullWidth: true })}
    >
      Tiếp tục với Google
    </a>
  );
}