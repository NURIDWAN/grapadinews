import { router } from '@inertiajs/react';
import { useState, type FormEvent } from 'react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { csrfHeader } from '@/lib/csrf';
import { store } from '@/routes/register';

const fields = [
    {
        name: 'name',
        label: 'Nama lengkap',
        type: 'text',
        autoComplete: 'name',
        maxLength: 255,
    },
    {
        name: 'email',
        label: 'Email',
        type: 'email',
        autoComplete: 'email',
        maxLength: 255,
    },
    {
        name: 'password',
        label: 'Kata sandi',
        type: 'password',
        autoComplete: 'new-password',
    },
    {
        name: 'password_confirmation',
        label: 'Konfirmasi kata sandi',
        type: 'password',
        autoComplete: 'new-password',
    },
] as const;

type ValidationErrors = Partial<
    Record<(typeof fields)[number]['name'], string[]>
>;

export default function CommunityRegisterForm({
    onLogin,
    onSuccess,
}: {
    onLogin: () => void;
    onSuccess: () => void;
}) {
    const [processing, setProcessing] = useState(false);
    const [errors, setErrors] = useState<ValidationErrors>({});
    const [statusError, setStatusError] = useState('');
    const [registrationRole, setRegistrationRole] = useState<'member' | 'author'>('member');

    const submit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const body = new FormData(event.currentTarget);
        body.set('registration_role', registrationRole);

        const registration = store();
        setErrors({});
        setStatusError('');
        setProcessing(true);

        try {
            const response = await fetch(registration.url, {
                method: registration.method,
                headers: {
                    Accept: 'application/json',
                    ...csrfHeader(),
                    'X-Auth-Portal': 'community',
                },
                body,
            });

            if (response.status === 201) {
                router.flushAll();
                router.reload({ onSuccess });
                return;
            }

            if (response.status === 422) {
                const { errors: validationErrors } = await response.json();
                setErrors(validationErrors);
                return;
            }

            setStatusError(
                response.status === 419
                    ? 'Sesi telah berakhir. Muat ulang halaman lalu coba lagi.'
                    : response.status === 429
                      ? 'Terlalu banyak percobaan. Coba lagi sebentar.'
                      : 'Pendaftaran belum berhasil. Silakan coba lagi.',
            );
        } catch {
            setStatusError('Pendaftaran belum berhasil. Silakan coba lagi.');
        } finally {
            setProcessing(false);
        }
    };

    return (
        <form onSubmit={submit} className="space-y-3.5">
            <fieldset className="space-y-2">
                <legend className="text-sm font-medium text-white">Jenis akun</legend>
                <div className="grid gap-2 sm:grid-cols-2">
                    {[
                        {
                            value: 'member' as const,
                            title: 'Member Circle',
                            description: 'Bergabung dan berinteraksi di komunitas.',
                        },
                        {
                            value: 'author' as const,
                            title: 'Author / Penulis',
                            description: 'Menulis dan membagikan konten.',
                        },
                    ].map((option) => {
                        const isSelected = registrationRole === option.value;

                        return (
                            <label
                                key={option.value}
                                className={`relative flex cursor-pointer items-start gap-3 rounded-lg border p-3 transition-colors ${
                                    isSelected
                                        ? 'border-[#ff981f] bg-[#ff981f]/10'
                                        : 'border-[#394653] bg-[#141920] hover:border-[#667687]'
                                }`}
                            >
                                <input
                                    type="radio"
                                    name="registration_role"
                                    value={option.value}
                                    checked={isSelected}
                                    onChange={() => setRegistrationRole(option.value)}
                                    className="mt-0.5 size-4 accent-[#ff981f]"
                                />
                                <span className="min-w-0">
                                    <span className="block text-sm font-semibold text-white">
                                        {option.title}
                                    </span>
                                    <span className="mt-0.5 block text-xs leading-relaxed text-slate-400">
                                        {option.description}
                                    </span>
                                </span>
                            </label>
                        );
                    })}
                </div>
            </fieldset>
            {fields.map(({ name, label, ...inputProps }) => {
                const id = `circle-register-${name}`;
                const error = errors[name]?.[0];

                return (
                    <div key={name} className="space-y-1.5">
                        <Label htmlFor={id}>{label}</Label>
                        <Input
                            {...inputProps}
                            id={id}
                            name={name}
                            required
                            autoFocus={name === 'name'}
                            aria-invalid={Boolean(error)}
                            aria-describedby={error ? `${id}-error` : undefined}
                            className="h-11 border-[#394653] bg-[#141920] text-base"
                        />
                        <InputError
                            id={`${id}-error`}
                            role="alert"
                            message={error}
                        />
                    </div>
                );
            })}
            {statusError && (
                <p role="alert" className="text-sm text-red-300">
                    {statusError}
                </p>
            )}
            <Button
                type="submit"
                disabled={processing}
                className="min-h-11 w-full bg-[#ff981f] font-bold text-[#16191e] hover:bg-orange-300"
            >
                {processing ? 'Memproses…' : 'Daftar'}
            </Button>
            <p className="text-center text-sm text-slate-400">
                Sudah punya akun?{' '}
                <button
                    type="button"
                    disabled={processing}
                    onClick={onLogin}
                    className="font-semibold text-[#ffb45e]"
                >
                    Masuk
                </button>
            </p>
        </form>
    );
}
