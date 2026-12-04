import { Link, router, usePage } from '@inertiajs/react';
import {
    createContext,
    useContext,
    useState,
    type ComponentProps,
    type FormEvent,
} from 'react';
import CommunityRegisterForm from '@/components/community/community-register-form';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { csrfHeader } from '@/lib/csrf';
import { store as login } from '@/routes/login';
import { request as resetPassword } from '@/routes/password';
import { store as verify } from '@/routes/two-factor/login';
import type { User } from '@/types';

export type CommunityAuthMode = 'login' | 'register';

export const CommunityAuthContext = createContext<
    (mode: CommunityAuthMode) => void
>(() => {});

export function useCommunityLogin() {
    const openAuth = useContext(CommunityAuthContext);

    return () => openAuth('login');
}

export function CommunityRegisterButton(props: ComponentProps<'button'>) {
    const openAuth = useContext(CommunityAuthContext);

    return (
        <button
            type="button"
            aria-haspopup="dialog"
            {...props}
            onClick={() => openAuth('register')}
        />
    );
}

export function CommunityActionButton({
    onClick,
    ...props
}: ComponentProps<'button'>) {
    const openLogin = useCommunityLogin();
    const { auth } = usePage<{ auth: { user: User | null } }>().props;

    return (
        <button
            type="button"
            aria-haspopup={auth.user ? undefined : 'dialog'}
            {...props}
            onClick={auth.user && onClick ? onClick : openLogin}
        />
    );
}

export default function CommunityAuthDialog({
    mode,
    onClose,
}: {
    mode: CommunityAuthMode | null;
    onClose: () => void;
}) {
    const openAuth = useContext(CommunityAuthContext);
    const isRegister = mode === 'register';

    return (
        <Dialog
            open={mode !== null}
            onOpenChange={(next) => !next && onClose()}
        >
            <DialogContent className="dark w-[calc(100%-2rem)] max-h-[calc(100dvh-2rem)] max-w-lg gap-5 overflow-y-auto overscroll-contain rounded-2xl border border-[#35424f] bg-[#191f26] p-5 text-[#f2f5f8] shadow-2xl shadow-black/40 sm:max-h-[calc(100dvh-3rem)] sm:p-7">
                <DialogTitle className="pr-8 text-xl font-bold tracking-tight">
                    {isRegister
                        ? 'Daftar Grapadi Circle'
                        : 'Masuk ke Grapadi Circle'}
                </DialogTitle>
                <DialogDescription className="-mt-2 text-sm leading-6 text-slate-400">
                    {isRegister
                        ? 'Buat akun gratis untuk bergabung dengan komunitas.'
                        : 'Lanjutkan ke komunitas dan terhubung dengan anggota.'}
                </DialogDescription>
                {mode === 'login' && <CommunityLoginForm onClose={onClose} />}
                {isRegister && (
                    <CommunityRegisterForm
                        onLogin={() => openAuth('login')}
                        onSuccess={onClose}
                    />
                )}
            </DialogContent>
        </Dialog>
    );
}

function CommunityLoginForm({ onClose }: { onClose: () => void }) {
    const [step, setStep] = useState<'credentials' | 'code' | 'recovery'>(
        'credentials',
    );
    const [processing, setProcessing] = useState(false);
    const [error, setError] = useState('');
    const isCredentials = step === 'credentials';
    const isRecovery = step === 'recovery';
    const inputStyle = 'h-11 border-[#394653] bg-[#141920] text-base';

    const submit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const fields = new FormData(event.currentTarget);
        const route = isCredentials ? login() : verify();
        setError('');
        setProcessing(true);

        try {
            const response = await fetch(route.url, {
                method: route.method,
                headers: {
                    Accept: 'application/json',
                    ...csrfHeader(),
                    'X-Auth-Portal': 'community',
                },
                body: fields,
            });

            if (!response.ok || (!isCredentials && response.status !== 204)) {
                setError(
                    response.status === 429
                        ? 'Terlalu banyak percobaan. Coba lagi sebentar.'
                        : response.status === 419
                          ? 'Sesi telah berakhir. Muat ulang halaman lalu coba lagi.'
                          : response.status === 422
                            ? isCredentials
                                ? 'Email atau kata sandi tidak sesuai.'
                                : 'Kode verifikasi tidak valid. Coba lagi.'
                            : 'Masuk belum berhasil. Silakan coba lagi.',
                );
                return;
            }

            if (isCredentials) {
                const payload = await response.json();

                if (payload.two_factor) {
                    setStep('code');
                    return;
                }

                if (payload.redirect) {
                    window.location.assign(payload.redirect);
                    return;
                }
            }

            router.flushAll();
            router.reload({ onSuccess: onClose });
        } catch {
            setError('Masuk belum berhasil. Silakan coba lagi.');
        } finally {
            setProcessing(false);
        }
    };

    return (
        <form onSubmit={submit} className="space-y-3.5">
            {isCredentials ? (
                <>
                    <div className="space-y-1.5">
                        <Label htmlFor="circle-email">Email</Label>
                        <Input
                            id="circle-email"
                            name="email"
                            type="email"
                            required
                            autoFocus
                            autoComplete="username"
                            className={inputStyle}
                        />
                    </div>
                    <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center justify-between gap-1">
                            <Label htmlFor="circle-password">Kata sandi</Label>
                            <Link
                                href={resetPassword()}
                                className="text-xs font-semibold text-[#ffb45e]"
                            >
                                Lupa kata sandi?
                            </Link>
                        </div>
                        <Input
                            id="circle-password"
                            name="password"
                            type="password"
                            required
                            autoComplete="current-password"
                            className={inputStyle}
                        />
                    </div>
                    <label className="flex min-h-8 items-center gap-2 text-sm text-slate-300">
                        <input
                            type="checkbox"
                            name="remember"
                            value="1"
                            className="size-4 accent-[#ff981f]"
                        />
                        Ingat saya
                    </label>
                </>
            ) : (
                <div className="space-y-2">
                    <Label htmlFor="circle-code">
                        {isRecovery
                            ? 'Kode pemulihan'
                            : 'Kode dari aplikasi autentikator'}
                    </Label>
                    <Input
                        key={step}
                        id="circle-code"
                        name={isRecovery ? 'recovery_code' : 'code'}
                        inputMode={isRecovery ? 'text' : 'numeric'}
                        autoComplete="one-time-code"
                        autoFocus
                        required
                        className={inputStyle}
                    />
                    <button
                        type="button"
                        disabled={processing}
                        onClick={() => {
                            setStep(isRecovery ? 'code' : 'recovery');
                            setError('');
                        }}
                        className="min-h-9 text-xs font-semibold text-[#ffb45e]"
                    >
                        {isRecovery
                            ? 'Gunakan kode autentikator'
                            : 'Gunakan kode pemulihan'}
                    </button>
                </div>
            )}
            {error && (
                <p role="alert" className="text-sm text-red-300">
                    {error}
                </p>
            )}
            <Button
                type="submit"
                disabled={processing}
                className="min-h-11 w-full bg-[#ff981f] font-bold text-[#16191e] hover:bg-orange-300"
            >
                {processing
                    ? 'Memproses…'
                    : isCredentials
                      ? 'Masuk'
                      : 'Verifikasi'}
            </Button>
            {isCredentials && (
                <p className="text-center text-sm text-slate-400">
                    Belum punya akun?{' '}
                    <CommunityRegisterButton
                        disabled={processing}
                        className="font-semibold text-[#ffb45e]"
                    >
                        Daftar
                    </CommunityRegisterButton>
                </p>
            )}
        </form>
    );
}
