export const vi = {
  "common.loading": "Đang tải...",
  "common.or": "hoặc",
  "common.retry": "Thử lại",
  "common.show": "Hiện",
  "common.hide": "Ẩn",
  "common.showPassword": "Hiện mật khẩu",
  "common.hidePassword": "Ẩn mật khẩu",

  "theme.label": "Giao diện",
  "theme.system": "Hệ thống",
  "theme.light": "Sáng",
  "theme.dark": "Tối",
  "language.label": "Ngôn ngữ",

  "auth.name": "Họ tên",
  "auth.email": "Email",
  "auth.password": "Mật khẩu",
  "auth.confirmPassword": "Xác nhận mật khẩu",
  "auth.google": "Tiếp tục với Google",
  "auth.unknownError": "Đã xảy ra lỗi không xác định.",

  "login.title": "Chào mừng trở lại",
  "login.description": "Đăng nhập để vào bảng công việc của bạn.",
  "login.submit": "Đăng nhập",
  "login.submitting": "Đang đăng nhập...",
  "login.forgot": "Quên mật khẩu?",
  "login.noAccount": "Chưa có tài khoản?",
  "login.createAccount": "Tạo tài khoản",
  "login.noticeVerified": "Email đã được xác thực. Bạn có thể đăng nhập.",
  "login.noticeReset":
    "Mật khẩu đã được đặt lại. Vui lòng đăng nhập bằng mật khẩu mới.",
  "login.googleDenied": "Bạn đã huỷ đăng nhập bằng Google.",
  "login.googleFailed": "Đăng nhập Google thất bại. Vui lòng thử lại.",

  "register.title": "Tạo tài khoản",
  "register.description": "Nhập thông tin bên dưới để bắt đầu dùng TaskFlow.",
  "register.submit": "Đăng ký",
  "register.submitting": "Đang đăng ký...",
  "register.haveAccount": "Đã có tài khoản?",
  "register.login": "Đăng nhập",

  "forgot.title": "Quên mật khẩu",
  "forgot.description":
    "Nhập email, chúng tôi sẽ gửi hướng dẫn đặt lại mật khẩu.",
  "verify.title": "Xác thực email",
  "reset.title": "Đổi mật khẩu",
  "reset.description": "Nhập mật khẩu mới cho tài khoản của bạn.",

  "validation.nameRequired": "Vui lòng nhập họ tên",
  "validation.nameMax": "Họ tên tối đa {max} ký tự",
  "validation.emailInvalid": "Email không hợp lệ",
  "validation.passwordRequired": "Vui lòng nhập mật khẩu",
  "validation.passwordMin": "Mật khẩu tối thiểu {min} ký tự",
  "validation.passwordMax": "Mật khẩu tối đa {max} ký tự",
  "validation.passwordMismatch": "Mật khẩu xác nhận không khớp",

  "error.generic": "Đã xảy ra lỗi. Vui lòng thử lại.",
  "error.server": "Máy chủ đang gặp sự cố, vui lòng thử lại sau.",
  "error.network": "Không kết nối được máy chủ. Vui lòng thử lại.",
  "error.refreshFailed": "Không thể làm mới phiên đăng nhập. Vui lòng thử lại.",
  "error.tooManyRequests":
    "Bạn thao tác quá nhanh, vui lòng thử lại sau ít phút.",

  "session.checking": "Đang kiểm tra phiên đăng nhập...",
  "session.checkFailed":
    "Không kiểm tra được phiên đăng nhập. Vui lòng thử lại.",

  "userMenu.account": "Tài khoản của {name}",
  "userMenu.login": "Đăng nhập",
  "userMenu.logout": "Đăng xuất",
  "userMenu.loggingOut": "Đang đăng xuất...",
  "userMenu.logoutFailed": "Chưa đăng xuất được, vui lòng thử lại.",

  "dashboard.title": "Bảng điều khiển",
  "dashboard.empty": "Các workspace của bạn sẽ hiện ở đây.",
  "dashboard.admin": "Quản trị hệ thống",
} as const;

export type MessageKey = keyof typeof vi;
