export function googleErrorMessage(code: string | null): string | null {
  if (code === "google_denied") return "Bạn đã huỷ đăng nhập bằng Google.";
  if (code === "google_failed")
    return "Đăng nhập Google thất bại. Vui lòng thử lại.";
  return null;
}
