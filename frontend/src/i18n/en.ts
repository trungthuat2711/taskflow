import type { MessageKey } from "./vi";

export const en: Record<MessageKey, string> = {
  "common.loading": "Loading...",
  "common.or": "or",
  "common.retry": "Try again",
  "common.show": "Show",
  "common.hide": "Hide",
  "common.showPassword": "Show password",
  "common.hidePassword": "Hide password",

  "theme.label": "Appearance",
  "theme.system": "System",
  "theme.light": "Light",
  "theme.dark": "Dark",
  "language.label": "Language",

  "auth.name": "Full name",
  "auth.email": "Email",
  "auth.password": "Password",
  "auth.confirmPassword": "Confirm password",
  "auth.google": "Continue with Google",
  "auth.unknownError": "Something went wrong.",

  "login.title": "Welcome back",
  "login.description": "Log in to open your boards.",
  "login.submit": "Log in",
  "login.submitting": "Logging in...",
  "login.forgot": "Forgot password?",
  "login.noAccount": "Don't have an account?",
  "login.createAccount": "Create account",
  "login.noticeVerified": "Your email has been verified. You can log in now.",
  "login.noticeReset":
    "Your password has been reset. Please log in with your new password.",
  "login.googleDenied": "You cancelled the Google sign-in.",
  "login.googleFailed": "Google sign-in failed. Please try again.",

  "register.title": "Create your account",
  "register.description": "Enter your details below to start using TaskFlow.",
  "register.submit": "Sign up",
  "register.submitting": "Signing up...",
  "register.haveAccount": "Already have an account?",
  "register.login": "Log in",

  "forgot.title": "Forgot password",
  "forgot.description":
    "Enter your email and we'll send you reset instructions.",
  "verify.title": "Verify your email",
  "reset.title": "Reset password",
  "reset.description": "Enter a new password for your account.",
  "forgot.submit": "Send instructions",
  "forgot.submitting": "Sending...",
  "forgot.success":
    "If this email address is registered, we have sent password reset instructions. Please check your inbox (including spam).",
  "forgot.backToLogin": "Back to log in",

  "verify.invalidLink": "Invalid link.",
  "verify.backToRegister": "Back to sign up",
  "verify.sentPrefix": "We sent a 6-digit code to",
  "verify.sentSuffix": "The code is valid for 15 minutes.",
  "verify.codeLabel": "Verification code",
  "verify.submit": "Verify",
  "verify.submitting": "Verifying...",
  "verify.resend": "Resend code",
  "verify.resendIn": "Resend code in {seconds}s",
  "verify.resent":
    "If the email is not verified yet, a new code has been sent.",

  "reset.invalidLink":
    "This password reset link is invalid or has already been opened.",
  "reset.requestNewLink": "Request a new link",
  "reset.newPassword": "New password",
  "reset.submit": "Reset password",
  "reset.submitting": "Saving...",

  "validation.nameRequired": "Please enter your name",
  "validation.nameMax": "Name must be at most {max} characters",
  "validation.emailInvalid": "Invalid email address",
  "validation.passwordRequired": "Please enter your password",
  "validation.passwordMin": "Password must be at least {min} characters",
  "validation.passwordMax": "Password must be at most {max} characters",
  "validation.passwordMismatch": "Passwords do not match",
  "validation.codeInvalid": "The code must be exactly 6 digits",

  "error.generic": "Something went wrong. Please try again.",
  "error.server": "The server is having problems. Please try again later.",
  "error.network": "Cannot reach the server. Please try again.",
  "error.refreshFailed": "Could not refresh your session. Please try again.",
  "error.tooManyRequests":
    "You're doing that too fast. Please try again in a few minutes.",

  "session.checking": "Checking your session...",
  "session.checkFailed": "Couldn't check your session. Please try again.",

  "userMenu.account": "{name}'s account",
  "userMenu.login": "Log in",
  "userMenu.logout": "Log out",
  "userMenu.loggingOut": "Logging out...",
  "userMenu.logoutFailed": "Couldn't log out. Please try again.",
  "userMenu.changeAvatar": "Change profile photo",
  "userMenu.uploadingAvatar": "Uploading...",
  "userMenu.removeAvatar": "Remove profile photo",
  "userMenu.removingAvatar": "Removing...",

  "avatar.invalidType": "Only JPG, PNG or WEBP images are accepted.",
  "avatar.tooLarge": "Image is too large, 2MB max.",
  "avatar.invalidFile": "This file isn't a valid image.",
  "avatar.uploadFailed": "Couldn't update your photo. Please try again.",
  "avatar.removeFailed": "Couldn't remove your photo. Please try again.",

  "dashboard.title": "Dashboard",
  "dashboard.admin": "System administration",

  "kanban.create": "Create",
  "kanban.creating": "Creating...",
  "kanban.save": "Save",
  "kanban.saving": "Saving...",
  "kanban.cancel": "Cancel",
  "kanban.rename": "Rename",
  "kanban.renameLabel": "New name",
  "kanban.renameItem": "Rename {name}",
  "kanban.remove": "Delete",
  "kanban.removing": "Deleting...",
  "kanban.removeItem": "Delete {name}",
  "kanban.actionFailed": "Something went wrong. Please try again.",
  "kanban.notFound": "This item no longer exists.",
  "kanban.nameRequired": "Please enter a name.",
  "kanban.nameMax": "Names can be up to {max} characters.",

  "workspaces.title": "Your workspaces",
  "workspaces.empty":
    "You don't have any workspaces yet. Create your first one to get started.",
  "workspaces.createButton": "Create workspace",
  "workspaces.createLabel": "Workspace name",
  "workspaces.removeConfirm":
    "Delete workspace “{name}”? All boards and cards inside will be deleted and can't be restored.",
  "workspaces.removed": "Workspace “{name}” deleted.",
  "workspaces.loadFailed": "Couldn't load your workspaces.",
  "workspaces.notFound": "This workspace wasn't found.",
  "workspaces.backToList": "All workspaces",

  "boards.title": "Boards",
  "boards.empty": "This workspace has no boards yet.",
  "boards.createButton": "Create board",
  "boards.createLabel": "Board name",
  "boards.removeConfirm":
    "Delete board “{name}”? All lists and cards inside will be deleted and can't be restored.",
  "boards.removed": "Board “{name}” deleted.",
  "boards.loadFailed": "Couldn't load the boards.",

  "boardView.backToWorkspace": "Back to workspace",
  "boardView.notFound": "This board wasn't found.",
  "boardView.loadFailed": "Couldn't load the board.",

  "lists.empty":
    "This board has no lists yet. Add your first list to get started.",
  "lists.addButton": "Add list",
  "lists.createLabel": "List name",
  "lists.removeConfirm": "Delete list “{name}”? This can't be undone.",
  "lists.removeConfirmCount":
    "Delete list “{name}”? Cards in it: {count}. This can't be undone.",
  "lists.removed": "List “{name}” deleted.",
  "lists.loadFailed": "Couldn't load the lists.",

  "cards.addButton": "Add card",
  "cards.createLabel": "Card title",
  "cards.loadFailed": "Couldn't load the cards.",

  "toast.regionLabel": "Notifications",
  "toast.close": "Close notification",
};
