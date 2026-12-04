import type { ReactNode } from 'react';
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetTitle,
} from '@/components/ui/sheet';

interface MobileFullscreenPanelProps {
    children: ReactNode;
    title: string;
    description: string;
    open: boolean;
    onClose: () => void;
}

export default function MobileFullscreenPanel({
    children,
    title,
    description,
    open,
    onClose,
}: MobileFullscreenPanelProps) {
    return (
        <Sheet
            open={open}
            onOpenChange={(next) => {
                if (!next) onClose();
            }}
        >
            <SheetContent
                side="right"
                className="dark h-dvh w-full max-w-none gap-0 overflow-hidden border-0 bg-[#101419] p-0 text-[#f2f5f8] sm:max-w-none [&>button]:top-[max(1rem,env(safe-area-inset-top))] [&>button]:right-[max(1rem,env(safe-area-inset-right))] [&>button]:text-slate-200"
            >
                <div className="shrink-0 border-b border-[#293440] pt-[env(safe-area-inset-top)]">
                    <div className="mx-auto flex min-h-14 max-w-2xl items-center px-4 pr-12">
                        <SheetTitle className="text-base font-bold text-white">
                            {title}
                        </SheetTitle>
                        <SheetDescription className="sr-only">
                            {description}
                        </SheetDescription>
                    </div>
                </div>
                <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
                    <div className="mx-auto w-full min-w-0 max-w-2xl px-4 pt-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
                        {children}
                    </div>
                </div>
            </SheetContent>
        </Sheet>
    );
}
