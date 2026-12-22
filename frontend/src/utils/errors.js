export function getFriendlyErrorMessage(err) {
  const code = err?.code || '';

  if (
    code === 'auth/invalid-credential' ||
    code === 'auth/wrong-password' ||
    code === 'auth/user-not-found'
  ) {
    return 'Incorrect email or password.';
  }
  if (code === 'auth/email-already-in-use') {
    return 'This email address is already registered.';
  }
  if (code === 'auth/weak-password') {
    return 'Your password needs at least 6 characters.';
  }
  if (code === 'auth/invalid-email') {
    return 'Please enter a valid email address.';
  }
  if (code === 'auth/too-many-requests') {
    return 'Too many attempts. Please wait a bit and try again.';
  }
  if (code === 'auth/operation-not-allowed') {
    return 'Email/Password sign-in is not enabled in the Firebase Console.';
  }
  if (code === 'auth/network-request-failed') {
    return 'Network error. Please check your internet connection.';
  }

  if (err?.message === 'Failed to fetch') {
    return 'Could not reach the server. Is the backend running on port 8080?';
  }

  return err?.message || 'Something went wrong. Please try again.';
}
