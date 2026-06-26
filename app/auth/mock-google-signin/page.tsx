import { redirect } from 'next/navigation';

export default function MockGoogleSignInPage() {
  redirect('/login');
}
