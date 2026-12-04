import { Bell, BellOff } from 'lucide-react';
import { usePushNotification } from '@/hooks/use-push-notification';

export default function MobileNotifications({
    vapidPublicKey,
}: {
    vapidPublicKey: string;
}) {
    const notifications = usePushNotification(vapidPublicKey);
    const canSubscribe = Boolean(vapidPublicKey && notifications.isSupported);
    const blocked = notifications.permission === 'denied';
    const Icon = notifications.isSubscribed ? Bell : BellOff;

    return (
        <section className="rounded-2xl border border-[#303a44] bg-[#1b2229] p-4">
            <div className="flex items-start gap-3">
                <Icon
                    aria-hidden="true"
                    className="mt-0.5 size-5 shrink-0 text-[#ffad49]"
                />
                <div className="min-w-0">
                    <h2 className="text-sm font-bold">Notifikasi berita</h2>
                    <p className="mt-1 text-sm leading-relaxed text-slate-400">
                        {!canSubscribe
                            ? 'Notifikasi push belum tersedia pada perangkat atau browser ini.'
                            : blocked
                              ? 'Izin notifikasi diblokir. Anda bisa mengubahnya di pengaturan browser.'
                              : notifications.isSubscribed
                                ? 'Perangkat ini menerima pemberitahuan artikel baru GrapadiNews.'
                                : 'Dapatkan pemberitahuan saat GrapadiNews menerbitkan artikel baru.'}
                    </p>
                </div>
            </div>
            {canSubscribe && !blocked && (
                <button
                    type="button"
                    disabled={notifications.loading}
                    onClick={
                        notifications.isSubscribed
                            ? notifications.unsubscribe
                            : notifications.subscribe
                    }
                    className="mt-4 min-h-11 rounded-xl bg-[#ff981f] px-4 text-sm font-bold text-[#16191e] disabled:opacity-60"
                >
                    {notifications.loading
                        ? 'Memproses…'
                        : notifications.isSubscribed
                          ? 'Nonaktifkan notifikasi'
                          : 'Aktifkan notifikasi'}
                </button>
            )}
            {notifications.error && (
                <p role="alert" className="mt-2 text-sm text-red-300">
                    {notifications.error}
                </p>
            )}
        </section>
    );
}
