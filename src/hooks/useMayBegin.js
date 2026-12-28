import { useEffect, useState } from 'react';

// Supabase keeps the sign-in of the Sys Admin in this browser under such a name
const isSignIn = (key) => /^sb-.*-auth-token$/.test(key);

/*
 * May this device open the website with the Begin button? Only where the Sys Admin is signed in:
 * the database lets nobody else change anything, and a visitor must not launch the website.
 */
export default function useMayBegin(begin) {
  const [signedIn, setSignedIn] = useState(false);

  useEffect(() => {
    if (!begin) return undefined;
    let gone = false;
    const look = async () => {
      let user = null;
      try {
        // Visitors do not load the library of Supabase for this
        if (Object.keys(window.localStorage).some(isSignIn)) {
          const { getSysAdminSession } = await import('../lib/supabaseClient');
          ({ user } = await getSysAdminSession());
        }
      } catch {
        // No storage or no network: no button, until the next look
      }
      if (!gone) setSignedIn(Boolean(user));
    };
    look();
    window.addEventListener('focus', look);
    return () => {
      gone = true;
      window.removeEventListener('focus', look);
    };
  }, [begin]);

  return Boolean(begin) && signedIn;
}
