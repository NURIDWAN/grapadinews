import QRCode from 'qrcode';
import { useEffect, useRef, useState } from 'react';
import { communityName } from '@/lib/community-brand';

const cardLabel = 'KARTU TANDA ANGGOTA';

interface KtaCardProps {
    name: string;
    role: string;
    memberNumber: string;
    tierLabel: string;
    memberSinceFormatted: string;
    photoUrl: string | null;
    verifyUrl: string;
    isVerified?: boolean;
    showDownload?: boolean;
    onCanvasReady?: (downloadFn: () => void) => void;
}

function roundRect(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    r: number,
) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
}

export default function KtaCard({
    name,
    role,
    memberNumber,
    tierLabel,
    memberSinceFormatted,
    photoUrl,
    verifyUrl,
    isVerified = false,
    showDownload = true,
}: KtaCardProps) {
    const cardRef = useRef<HTMLDivElement>(null);
    const [qrDataUrl, setQrDataUrl] = useState<string>('');

    useEffect(() => {
        let active = true;
        QRCode.toDataURL(verifyUrl, {
            width: 180,
            margin: 1,
            color: {
                dark: '#111111',
                light: '#ffffff',
            },
        })
            .then((url) => {
                if (active) {
                    setQrDataUrl(url);
                }
            })
            .catch(() => {
                // ignore
            });

        return () => {
            active = false;
        };
    }, [verifyUrl]);

    const handleDownloadPng = async () => {
        const card = cardRef.current;
        if (!card) {
            return;
        }

        const scale = 2;
        const w = Math.max(card.clientWidth, 560);
        const h = Math.round(w / 1.586);
        const canvas = document.createElement('canvas');
        canvas.width = w * scale;
        canvas.height = h * scale;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
            return;
        }

        ctx.scale(scale, scale);

        const bg = ctx.createLinearGradient(0, 0, w, h);
        bg.addColorStop(0, '#101923');
        bg.addColorStop(0.55, '#111923');
        bg.addColorStop(1, '#1d2630');
        ctx.fillStyle = bg;
        roundRect(ctx, 0, 0, w, h, 13);
        ctx.fill();

        ctx.strokeStyle = '#3a4652';
        ctx.lineWidth = 1;
        roundRect(ctx, 0.5, 0.5, w - 1, h - 1, 13);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(255, 138, 0, 0.16)';
        ctx.beginPath();
        ctx.arc(w - 30, -30, 180, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(w - 100, h + 60, 120, 0, Math.PI * 2);
        ctx.stroke();

        const pad = Math.max(18, w * 0.042);
        ctx.strokeStyle = 'rgba(255,255,255,0.11)';
        ctx.beginPath();
        ctx.moveTo(pad, 56);
        ctx.lineTo(w - pad, 56);
        ctx.stroke();

        ctx.fillStyle = '#ff8a00';
        roundRect(ctx, pad, 17, 30, 30, 7);
        ctx.fill();
        ctx.fillStyle = '#15191e';
        ctx.font = '900 18px Inter, Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('G', pad + 15, 38);

        ctx.textAlign = 'left';
        ctx.fillStyle = '#f4f6f8';
        ctx.font = 'bold 15px Inter, Arial, sans-serif';
        ctx.fillText(communityName, pad + 40, 30);
        ctx.fillStyle = '#9ca9b6';
        ctx.font = '8px Inter, Arial, sans-serif';
        ctx.fillText('BUSINESS · INVESTMENT · PROPERTY', pad + 40, 42);

        ctx.fillStyle = '#ffae49';
        ctx.font = 'bold 9px Inter, Arial, sans-serif';
        ctx.textAlign = 'right';
        ctx.fillText(tierLabel, w - pad, 34);
        ctx.textAlign = 'left';

        const px = pad;
        const py = Math.round(h * 0.25);
        const pw = Math.min(104, w * 0.17);
        const ph = pw;
        ctx.fillStyle = '#758795';
        roundRect(ctx, px, py, pw, ph, 10);
        ctx.fill();

        const drawInitial = () => {
            ctx.fillStyle = '#17202a';
            ctx.font = '900 36px Inter, Arial, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText((name.trim()[0] || 'M').toUpperCase(), px + pw / 2, py + ph * 0.63);
            ctx.textAlign = 'left';
        };

        if (photoUrl) {
            try {
                const img = new Image();
                img.crossOrigin = 'anonymous';
                await new Promise<void>((resolve, reject) => {
                    img.onload = () => resolve();
                    img.onerror = () => reject(new Error('Image load failed'));
                    img.src = photoUrl;
                });
                ctx.save();
                roundRect(ctx, px, py, pw, ph, 10);
                ctx.clip();
                ctx.drawImage(img, px, py, pw, ph);
                ctx.restore();
            } catch {
                drawInitial();
            }
        } else {
            drawInitial();
        }

        const tx = px + pw + 20;
        ctx.fillStyle = '#ffad49';
        ctx.font = 'bold 9px Inter, Arial, sans-serif';
        ctx.fillText('DIGITAL MEMBERSHIP CARD', tx, py + 12);

        ctx.fillStyle = '#f4f6f8';
        ctx.font = `bold ${Math.min(26, Math.round(w * 0.04))}px Inter, Arial, sans-serif`;
        ctx.fillText(name.trim() || 'Nama Member', tx, py + 42);

        ctx.fillStyle = '#c1cbd5';
        ctx.font = '11px Inter, Arial, sans-serif';
        ctx.fillText(role.trim() || 'Member Grapadi Circle', tx, py + 62);

        ctx.fillStyle = '#f4f6f8';
        ctx.font = 'bold 12px monospace';
        ctx.fillText(memberNumber, tx, py + 86);

        const qSize = Math.min(86, Math.round(w * 0.14));
        const qx = w - pad - qSize;
        const qy = py + 4;
        ctx.fillStyle = '#ffffff';
        roundRect(ctx, qx, qy, qSize, qSize, 6);
        ctx.fill();

        if (qrDataUrl) {
            try {
                const qrImg = new Image();
                await new Promise<void>((resolve, reject) => {
                    qrImg.onload = () => resolve();
                    qrImg.onerror = () => reject(new Error('QR load failed'));
                    qrImg.src = qrDataUrl;
                });
                ctx.drawImage(qrImg, qx + 4, qy + 4, qSize - 8, qSize - 8);
            } catch {
                // fallback noop
            }
        }

        ctx.fillStyle = '#aab5c1';
        ctx.font = '7px Inter, Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('SCAN TO VERIFY', qx + qSize / 2, qy + qSize + 12);
        ctx.textAlign = 'left';

        ctx.strokeStyle = 'rgba(255,255,255,0.11)';
        ctx.beginPath();
        ctx.moveTo(pad, h - 34);
        ctx.lineTo(w - pad, h - 34);
        ctx.stroke();

        ctx.fillStyle = '#f4f6f8';
        ctx.font = 'bold 9px Inter, Arial, sans-serif';
        ctx.fillText(cardLabel, pad, h - 15);
        ctx.fillStyle = '#9ba8b6';
        ctx.textAlign = 'right';
        ctx.font = '8px Inter, Arial, sans-serif';
        ctx.fillText(`MEMBER SINCE · ${memberSinceFormatted.toUpperCase()}`, w - pad, h - 15);

        const link = document.createElement('a');
        link.download = `KTA-Grapadi-Circle-${memberNumber}.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();
    };

    return (
        <div className="space-y-3">
            <div className="rounded-2xl border border-[#26313d] bg-[#0b1118] p-2.5">
                <div
                    ref={cardRef}
                    className="relative mx-auto aspect-[1.586] w-full max-w-[690px] overflow-hidden rounded-[13px] border border-[#3a4652] bg-gradient-to-br from-[#101923] via-[#111923] to-[#1d2630] text-[#f4f6f8] shadow-[0_22px_55px_rgba(0,0,0,0.45)]"
                >
                    <div className="pointer-events-none absolute -top-40 -right-28 size-[360px] rounded-full border border-[#ff8a00]/15 shadow-[0_0_0_24px_rgba(255,138,0,0.03),0_0_0_48px_rgba(255,138,0,0.02)]" />
                    <div className="pointer-events-none absolute right-14 -bottom-44 size-[240px] rounded-full border border-[#ff8a00]/12" />

                    <div className="relative z-10 flex h-full flex-col p-3.5 sm:p-6">
                        <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-2.5">
                            <div className="flex items-center gap-2">
                                <span className="grid size-7 place-items-center rounded-[7px] bg-gradient-to-br from-[#ff9a16] to-[#ff6b00] text-sm font-black text-[#15191e]">
                                    G
                                </span>
                                <div>
                                    <b className="block text-xs tracking-tight sm:text-sm">
                                        {communityName}
                                    </b>
                                    <small className="block text-[6px] tracking-[1px] text-[#9ca9b6] sm:text-[8px]">
                                        BUSINESS · INVESTMENT · PROPERTY
                                    </small>
                                </div>
                            </div>
                            <span className="rounded border border-[#ff8a00]/30 px-2 py-1 text-[7px] font-black tracking-[1px] text-[#ffae49] sm:text-[9px]">
                                {tierLabel}
                            </span>
                        </div>

                        <div className="flex min-h-0 flex-1 items-center gap-3 py-3 sm:gap-6">
                            <div className="grid aspect-square w-14 shrink-0 place-items-center overflow-hidden rounded-[10px] border border-[#536170] bg-gradient-to-br from-[#9aabba] to-[#354755] text-2xl font-black text-[#17202a] sm:w-24 sm:text-4xl">
                                {photoUrl ? (
                                    <img src={photoUrl} alt={name} className="size-full object-cover" />
                                ) : (
                                    (name.trim().charAt(0) || 'M').toUpperCase()
                                )}
                            </div>

                            <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-1.5 text-[7px] font-black tracking-[1.3px] text-[#ffad49] sm:text-[9px]">
                                    <span>DIGITAL MEMBERSHIP CARD</span>
                                    {isVerified && <span className="text-[#19c78a]">· VERIFIED ✓</span>}
                                </div>
                                <h3 className="my-1 truncate text-base leading-tight font-extrabold tracking-tight sm:my-1.5 sm:text-2xl">
                                    {name.trim() || 'Nama Member'}
                                </h3>
                                <div className="truncate text-[9px] text-[#c1cbd5] sm:text-[11px]">
                                    {role.trim() || 'Member Grapadi Circle'}
                                </div>
                                <div className="mt-2 font-mono text-[10px] font-extrabold tracking-wider sm:mt-2.5 sm:text-xs">
                                    {memberNumber}
                                </div>
                            </div>

                            <div className="w-14 shrink-0 text-center sm:w-22">
                                <div className="grid aspect-square w-full place-items-center overflow-hidden rounded-md bg-white p-1">
                                    {qrDataUrl ? (
                                        <img src={qrDataUrl} alt={`QR ${memberNumber}`} className="size-full" />
                                    ) : (
                                        <span className="text-[8px] font-bold text-[#17202a]">QR</span>
                                    )}
                                </div>
                                <small className="mt-1 block text-[5px] tracking-wide text-[#aab5c1] sm:text-[7px]">
                                    SCAN TO VERIFY
                                </small>
                            </div>
                        </div>

                        <div className="flex items-end justify-between gap-2 border-t border-white/10 pt-2">
                            <b className="text-[7px] tracking-[1px] sm:text-[9px]">
                                {cardLabel}
                            </b>
                            <span className="text-right text-[6px] text-[#9ba8b6] sm:text-[8px]">
                                MEMBER SINCE · {memberSinceFormatted.toUpperCase()}
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            {showDownload && (
                <div className="flex justify-end">
                    <button
                        type="button"
                        onClick={handleDownloadPng}
                        className="rounded-lg bg-[#ff8a00] px-4 py-2 text-xs font-extrabold text-[#171b20] transition-colors hover:bg-[#ff9a16]"
                    >
                        Download KTA PNG
                    </button>
                </div>
            )}
        </div>
    );
}
