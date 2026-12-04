import { Link, useForm, usePage } from '@inertiajs/react';
import {
    Briefcase,
    Calendar,
    Crown,
    ImagePlus,
    Lock,
    PenLine,
    X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useCommunityLogin } from '@/components/community/community-auth';
import TiptapEditor from '@/components/editor/tiptap-editor';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { index as membership } from '@/routes/community/membership';
import { store } from '@/routes/community/posts';
import type { User } from '@/types';
import type {
    CommunityPostItem,
    CommunitySidebarProps,
} from '@/types/community';

interface PostComposerProps {
    groups: { id: number; name: string; slug: string }[];
    defaultGroupId?: number | null;
    defaultType?: CommunityPostItem['type'];
    viewerProfile?: CommunitySidebarProps['viewerProfile'];
    fullscreen?: boolean;
    selectPhotoOnOpen?: boolean;
    onClose?: () => void;
}

export default function PostComposer({
    groups,
    defaultGroupId = null,
    defaultType = 'general',
    viewerProfile = null,
    fullscreen = false,
    selectPhotoOnOpen = false,
    onClose,
}: PostComposerProps) {
    const { auth, hasPendingUpgrade = false } = usePage<{
        auth: { user: User | null };
        hasPendingUpgrade?: boolean;
    }>().props;
    const openLogin = useCommunityLogin();
    const [isOpen, setIsOpen] = useState(false);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [tagInput, setTagInput] = useState('');
    const [editorKey, setEditorKey] = useState(0);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const form = useForm<{
        type: 'general' | 'opportunity' | 'event_share';
        opportunity_category:
            | 'partnership'
            | 'business'
            | 'product_service'
            | 'property'
            | 'investment'
            | 'other'
            | '';
        title: string;
        body: string;
        community_group_id: string;
        tags: string[];
        image: File | null;
        quota?: string;
    }>({
        type: defaultType,
        opportunity_category:
            defaultType === 'opportunity' ? 'partnership' : '',
        title: '',
        body: '',
        community_group_id: defaultGroupId ? String(defaultGroupId) : '',
        tags: [],
        image: null,
    });

    const openWithType = (
        type: 'general' | 'opportunity' | 'event_share',
        triggerImage = false,
    ) => {
        if (!auth.user) {
            openLogin();
            return;
        }
        setIsOpen(true);
        form.setData('type', type);
        if (type === 'opportunity' && !form.data.opportunity_category) {
            form.setData('opportunity_category', 'partnership');
        }
        if (triggerImage) {
            setTimeout(() => fileInputRef.current?.click(), 50);
        }
    };

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) {
            return;
        }
        form.setData('image', file);
        const reader = new FileReader();
        reader.onload = () => setImagePreview(reader.result as string);
        reader.readAsDataURL(file);
    };

    const addTag = () => {
        const cleaned = tagInput.trim().replace(/^#/, '');
        if (
            !cleaned ||
            form.data.tags.includes(cleaned) ||
            form.data.tags.length >= 5
        ) {
            return;
        }
        form.setData('tags', [...form.data.tags, cleaned]);
        setTagInput('');
    };

    const removeTag = (tag: string) => {
        form.setData(
            'tags',
            form.data.tags.filter((t) => t !== tag),
        );
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        form.submit(store(), {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                form.reset();
                setImagePreview(null);
                setTagInput('');
                setEditorKey((prev) => prev + 1);
                closeComposer();
            },
        });
    };

    const user = auth.user;
    const isQuotaLocked = Boolean(
        user && viewerProfile && viewerProfile.can_post === false,
    );
    const remainingFreePosts = viewerProfile?.remaining_free_posts ?? null;
    const freePostsLimit = viewerProfile?.free_posts_limit;
    const closeComposer = () => {
        setIsOpen(false);
        onClose?.();
    };

    useEffect(() => {
        if (fullscreen && selectPhotoOnOpen && !isQuotaLocked) {
            const timer = window.setTimeout(
                () => fileInputRef.current?.click(),
                50,
            );
            return () => window.clearTimeout(timer);
        }
    }, [fullscreen, selectPhotoOnOpen, isQuotaLocked]);

    if (isQuotaLocked) {
        return (
            <section className="mb-3.5 rounded-[13px] border border-[#ff8a00]/40 bg-gradient-to-br from-[#1b1610] via-[#121821] to-[#111720] p-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-start gap-3">
                        <div className="grid size-10 shrink-0 place-items-center rounded-xl border border-[#ff8a00]/40 bg-[#ff8a00]/15 text-[#ffad49]">
                            <Lock className="size-5" />
                        </div>
                        <div>
                            <div className="flex flex-wrap items-center gap-2">
                                <span className="rounded bg-[#ff8a00]/20 px-1.5 py-0.5 text-[9px] font-black tracking-wider text-[#ffad49]">
                                    {freePostsLimit === undefined
                                        ? 'KUOTA POSTING HABIS'
                                        : `POSTING KE-${freePostsLimit + 1} TERKUNCI`}
                                </span>
                            </div>
                            <h3 className="mt-1 text-sm font-bold text-[#f2f5f8]">
                                Kuota posting gratis komunitas Anda telah habis
                            </h3>
                            <p className="mt-0.5 text-xs text-[#a7b2bf]">
                                {hasPendingUpgrade
                                    ? 'Pengajuan Premium Anda menunggu verifikasi.'
                                    : 'Aktifkan Premium untuk terus memposting di komunitas.'}
                            </p>
                        </div>
                    </div>
                    <Link
                        href={membership()}
                        className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-[#ff8a00] px-4 py-2.5 text-xs font-extrabold text-[#161b20] transition-colors hover:bg-[#ff9a16]"
                    >
                        <Crown className="size-4" />
                        {hasPendingUpgrade
                            ? 'Lihat pengajuan'
                            : 'Upgrade Premium'}
                    </Link>
                </div>
            </section>
        );
    }

    const composeForm = (
        <form
            onSubmit={handleSubmit}
            className={
                fullscreen
                    ? 'space-y-3'
                    : 'mt-3 space-y-3 border-t border-[#26313d] pt-3'
            }
        >
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <div>
                    <label className="mb-1 block text-[10px] font-bold text-[#8e9baa]">
                        Tipe Postingan
                    </label>
                    <Select
                        value={form.data.type}
                        onValueChange={(value) => {
                            const nextType = value as
                                | 'general'
                                | 'opportunity'
                                | 'event_share';
                            form.setData('type', nextType);
                            if (
                                nextType === 'opportunity' &&
                                !form.data.opportunity_category
                            ) {
                                form.setData(
                                    'opportunity_category',
                                    'partnership',
                                );
                            }
                        }}
                    >
                        <SelectTrigger className="h-9 w-full rounded-lg border-[#293541] bg-[#0d131b] text-xs text-white focus:border-[#ff8a00] focus:ring-[#ff8a00]/30">
                            <SelectValue placeholder="Pilih tipe postingan" />
                        </SelectTrigger>
                        <SelectContent className="border-[#293541] bg-[#111720] text-[#f2f5f8]">
                            <SelectItem
                                value="general"
                                className="text-xs focus:bg-[#1a2531] focus:text-white"
                            >
                                Diskusi / Insight
                            </SelectItem>
                            <SelectItem
                                value="opportunity"
                                className="text-xs focus:bg-[#1a2531] focus:text-white"
                            >
                                Peluang Bisnis
                            </SelectItem>
                            <SelectItem
                                value="event_share"
                                className="text-xs focus:bg-[#1a2531] focus:text-white"
                            >
                                Info Agenda / Event
                            </SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                {form.data.type === 'opportunity' ? (
                    <div>
                        <label className="mb-1 block text-[10px] font-bold text-[#8e9baa]">
                            Kategori Peluang
                        </label>
                        <Select
                            value={
                                form.data.opportunity_category || 'partnership'
                            }
                            onValueChange={(value) =>
                                form.setData(
                                    'opportunity_category',
                                    value as
                                        | 'partnership'
                                        | 'business'
                                        | 'product_service'
                                        | 'property'
                                        | 'investment'
                                        | 'other',
                                )
                            }
                        >
                            <SelectTrigger className="h-9 w-full rounded-lg border-[#293541] bg-[#0d131b] text-xs text-white focus:border-[#ff8a00] focus:ring-[#ff8a00]/30">
                                <SelectValue placeholder="Pilih kategori peluang" />
                            </SelectTrigger>
                            <SelectContent className="border-[#293541] bg-[#111720] text-[#f2f5f8]">
                                <SelectItem
                                    value="partnership"
                                    className="text-xs focus:bg-[#1a2531] focus:text-white"
                                >
                                    PARTNERSHIP
                                </SelectItem>
                                <SelectItem
                                    value="business"
                                    className="text-xs focus:bg-[#1a2531] focus:text-white"
                                >
                                    PROMOSI USAHA
                                </SelectItem>
                                <SelectItem
                                    value="product_service"
                                    className="text-xs focus:bg-[#1a2531] focus:text-white"
                                >
                                    PRODUK &amp; JASA
                                </SelectItem>
                                <SelectItem
                                    value="property"
                                    className="text-xs focus:bg-[#1a2531] focus:text-white"
                                >
                                    PROPERTY
                                </SelectItem>
                                <SelectItem
                                    value="investment"
                                    className="text-xs focus:bg-[#1a2531] focus:text-white"
                                >
                                    INVESTMENT
                                </SelectItem>
                                <SelectItem
                                    value="other"
                                    className="text-xs focus:bg-[#1a2531] focus:text-white"
                                >
                                    LAINNYA
                                </SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                ) : (
                    <div>
                        <label className="mb-1 block text-[10px] font-bold text-[#8e9baa]">
                            Grup Diskusi (Opsional)
                        </label>
                        <Select
                            value={form.data.community_group_id || 'none'}
                            onValueChange={(value) =>
                                form.setData(
                                    'community_group_id',
                                    value === 'none' ? '' : value,
                                )
                            }
                        >
                            <SelectTrigger className="h-9 w-full rounded-lg border-[#293541] bg-[#0d131b] text-xs text-white focus:border-[#ff8a00] focus:ring-[#ff8a00]/30">
                                <SelectValue placeholder="Feed Utama Komunitas" />
                            </SelectTrigger>
                            <SelectContent className="border-[#293541] bg-[#111720] text-[#f2f5f8]">
                                <SelectItem
                                    value="none"
                                    className="text-xs focus:bg-[#1a2531] focus:text-white"
                                >
                                    Feed Utama Komunitas
                                </SelectItem>
                                {groups.map((g) => (
                                    <SelectItem
                                        key={g.id}
                                        value={String(g.id)}
                                        className="text-xs focus:bg-[#1a2531] focus:text-white"
                                    >
                                        {g.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                )}
            </div>

            {form.data.type === 'opportunity' && (
                <div>
                    <input
                        type="text"
                        value={form.data.title}
                        onChange={(e) => form.setData('title', e.target.value)}
                        placeholder="Judul singkat peluang bisnis (contoh: Mitra distribusi FMCG Jabodetabek)"
                        className="w-full rounded-lg border border-[#293541] bg-[#0d131b] px-3 py-2 text-xs text-white placeholder-[#7f8d9c] outline-none focus:border-[#ff8a00]"
                    />
                </div>
            )}

            <div className="dark">
                <div className="overflow-hidden rounded-lg border border-[#293541] bg-[#0d131b]">
                    <TiptapEditor
                        key={editorKey}
                        content={form.data.body}
                        onChange={(html) => form.setData('body', html)}
                        placeholder="Tulis insight, pertanyaan, atau detail peluang kolaborasi..."
                        className="min-h-[150px] text-xs text-[#f2f5f8]"
                    />
                </div>
                {form.errors.body && (
                    <p className="mt-1 text-[11px] text-red-400">
                        {form.errors.body}
                    </p>
                )}
                {form.errors.quota && (
                    <p className="mt-1 text-[11px] text-[#ffad49]">
                        {form.errors.quota}{' '}
                        <Link
                            href={membership()}
                            className="font-bold underline"
                        >
                            {hasPendingUpgrade
                                ? 'Lihat pengajuan'
                                : 'Upgrade sekarang'}
                        </Link>
                    </p>
                )}
            </div>

            {imagePreview && (
                <div className="relative inline-block overflow-hidden rounded-lg border border-[#293541]">
                    <img
                        src={imagePreview}
                        alt="Preview"
                        className="max-h-48 w-auto object-cover"
                    />
                    <button
                        type="button"
                        onClick={() => {
                            setImagePreview(null);
                            form.setData('image', null);
                            if (fileInputRef.current) {
                                fileInputRef.current.value = '';
                            }
                        }}
                        className="absolute top-1.5 right-1.5 rounded-full bg-black/75 p-1 text-white hover:bg-black"
                    >
                        <X className="size-3.5" />
                    </button>
                </div>
            )}

            {fullscreen && (
                <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-[#354352] bg-[#18222d] px-3 text-xs font-semibold text-[#f2f5f8]"
                >
                    <ImagePlus
                        aria-hidden="true"
                        className="size-4 text-[#ffad49]"
                    />{' '}
                    Tambah foto
                </button>
            )}
            <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={handleImageChange}
            />
            {form.errors.image && (
                <p className="text-[11px] text-red-400">{form.errors.image}</p>
            )}

            <div className="flex flex-wrap items-center gap-2">
                <input
                    type="text"
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                            e.preventDefault();
                            addTag();
                        }
                    }}
                    placeholder="Tambah tag (tekan Enter, maks 5)"
                    className="w-full rounded-lg sm:w-52 border border-[#293541] bg-[#0d131b] px-2.5 py-1.5 text-[11px] text-white placeholder-[#7f8d9c] outline-none focus:border-[#ff8a00]"
                />
                <button
                    type="button"
                    onClick={addTag}
                    className="rounded-md border border-[#354352] bg-[#18222d] px-2.5 py-1.5 text-[10px] font-bold text-[#eaf0f5] hover:border-[#ff8a00]"
                >
                    + Tag
                </button>
                {form.data.tags.map((tag) => (
                    <span
                        key={tag}
                        className="inline-flex items-center gap-1 rounded bg-[#2c2116] px-2 py-0.5 text-[10px] text-[#f0a34a]"
                    >
                        #{tag}
                        <button
                            type="button"
                            onClick={() => removeTag(tag)}
                            className="hover:text-white"
                        >
                            ×
                        </button>
                    </span>
                ))}
            </div>

            <div className="flex items-center justify-end gap-2 pt-1">
                <button
                    type="button"
                    onClick={closeComposer}
                    className="rounded-lg border border-[#354352] bg-[#18222d] px-3 py-1.5 text-xs font-bold text-[#eaf0f5]"
                >
                    Batal
                </button>
                <button
                    type="submit"
                    disabled={form.processing}
                    className="rounded-lg bg-[#ff8a00] px-4 py-1.5 text-xs font-extrabold text-[#161b20] hover:bg-[#ff9a16] disabled:opacity-60"
                >
                    {form.processing ? 'Memposting...' : 'Publikasikan'}
                </button>
            </div>
        </form>
    );

    if (fullscreen) {
        return composeForm;
    }

    return (
        <section className="mb-3.5 rounded-[13px] border border-[#26313e] bg-[#111720] p-3.5">
            {user &&
                viewerProfile &&
                !viewerProfile.is_premium &&
                remainingFreePosts !== null &&
                freePostsLimit !== undefined && (
                    <div className="mb-2.5 rounded-lg border border-[#26313d] bg-[#0d131b] px-3 py-1.5 text-[11px]">
                        <span className="text-[#a7b2bf]">
                            Status Free Member:{' '}
                            <strong className="text-[#f2f5f8]">
                                {remainingFreePosts}/{freePostsLimit}
                            </strong>{' '}
                            kuota posting gratis tersisa
                        </span>
                    </div>
                )}
            <div className="flex items-center gap-2 sm:gap-2.5">
                <div className="grid size-8 shrink-0 place-items-center overflow-hidden rounded-full bg-gradient-to-br from-[#9aaebe] to-[#364755] text-xs font-bold text-[#15191e] sm:size-9">
                    {user?.profile_photo_url ? (
                        <img
                            src={user.profile_photo_url}
                            alt={user.name}
                            className="size-full object-cover"
                        />
                    ) : (
                        (user?.name?.charAt(0) || 'G').toUpperCase()
                    )}
                </div>
                <button
                    type="button"
                    onClick={() => openWithType(defaultType)}
                    className="min-w-0 flex-1 rounded-[9px] border border-[#2a3542] bg-[#0d131b] px-3 py-2.5 text-left text-xs text-[#8e9baa] transition-colors hover:border-[#ff8a00]/60 sm:px-3.5"
                >
                    Bagikan insight atau peluang bisnis…
                </button>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-1 border-t border-[#26313d] pt-2.5 sm:flex sm:flex-wrap sm:gap-2">
                <button
                    type="button"
                    onClick={() => openWithType('general')}
                    className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-[11px] font-bold text-[#aab6c4] hover:bg-[#1a2531] hover:text-white"
                >
                    <PenLine className="size-3.5 text-[#ff8a00]" />
                    Tulis posting
                </button>
                <button
                    type="button"
                    onClick={() => openWithType('general', true)}
                    className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-[11px] font-bold text-[#aab6c4] hover:bg-[#1a2531] hover:text-white"
                >
                    <ImagePlus className="size-3.5 text-[#ff8a00]" />
                    Foto / gambar
                </button>
                <button
                    type="button"
                    onClick={() => openWithType('opportunity')}
                    className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-[11px] font-bold text-[#aab6c4] hover:bg-[#1a2531] hover:text-white"
                >
                    <Briefcase className="size-3.5 text-[#ff8a00]" />
                    Peluang bisnis
                </button>
                <button
                    type="button"
                    onClick={() => openWithType('event_share')}
                    className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-[11px] font-bold text-[#aab6c4] hover:bg-[#1a2531] hover:text-white"
                >
                    <Calendar className="size-3.5 text-[#ff8a00]" />
                    Info agenda
                </button>
            </div>

            {isOpen && composeForm}
        </section>
    );
}
