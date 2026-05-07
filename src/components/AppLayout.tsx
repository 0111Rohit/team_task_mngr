'use client';

import { ReactNode, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import styles from './AppLayout.module.css';

export default function AppLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [me, setMe] = useState<{ id: string; name: string; email: string } | null>(null);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
    router.refresh();
  };

  useEffect(() => {
    let cancelled = false;
    fetch('/api/auth/me')
      .then(async (r) => {
        if (!r.ok) return null;
        const data = (await r.json()) as { user?: { id: string; name: string; email: string } };
        return data.user ?? null;
      })
      .then((u) => {
        if (!cancelled) setMe(u);
      })
      .catch(() => {
        if (!cancelled) setMe(null);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      const t = e.target as HTMLElement | null;
      if (!t) return;
      if (t.closest?.(`.${styles.userMenu}`)) return;
      setMenuOpen(false);
    };
    document.addEventListener('click', onDoc);
    return () => document.removeEventListener('click', onDoc);
  }, []);

  const initials = useMemo(() => {
    const name = me?.name || 'Account';
    const parts = name.split(' ').filter(Boolean);
    const i = parts
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase?.() ?? '')
      .join('');
    return i || 'U';
  }, [me?.name]);

  return (
    <div className={styles.appContainer}>
      <aside className={styles.sidebar}>
        <div className={styles.logo}>
          Team<span>Task</span>
        </div>
        <nav className={styles.nav}>
          <Link href="/dashboard" className={`${styles.navItem} ${pathname === '/dashboard' ? styles.active : ''}`}>
            Dashboard
          </Link>
          <Link href="/projects" className={`${styles.navItem} ${pathname.startsWith('/projects') ? styles.active : ''}`}>
            Projects
          </Link>
        </nav>
        <div className={styles.bottomNav}>
          <div className={styles.userMenu}>
            <button
              type="button"
              className={styles.userButton}
              onClick={() => setMenuOpen((v) => !v)}
              aria-expanded={menuOpen}
              aria-haspopup="menu"
            >
              <span className={styles.avatar}>{initials}</span>
              <span className={styles.userMeta}>
                <span className={styles.userName}>{me?.name || 'Account'}</span>
                <span className={styles.userEmail}>{me?.email || 'Signed in'}</span>
              </span>
              <span className={styles.chev} aria-hidden="true">
                ▾
              </span>
            </button>

            {menuOpen && (
              <div className={styles.userDropdown} role="menu" aria-label="Account menu">
                <button type="button" className={styles.menuItem} onClick={() => setMenuOpen(false)}>
                  Preferences (soon)
                </button>
                <div className={styles.menuSep} aria-hidden="true" />
                <button type="button" className={styles.menuItemDanger} onClick={handleLogout}>
                  Sign out
                </button>
              </div>
            )}
          </div>
        </div>
      </aside>
      <main className={styles.mainContent}>
        {children}
      </main>
    </div>
  );
}
