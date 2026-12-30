'use client';

import { MenuIcon, XIcon } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { SiteNav } from './site-nav';

const TOUCH = 'relative pointer-coarse:after:absolute pointer-coarse:after:-inset-2';

export function MobileNav() {
    const [open, setOpen] = useState(false);

    return (
        <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger
                render={<Button variant="ghost" size="icon-sm" className={`${TOUCH} md:hidden`} aria-label="Open the menu" />}
            >
                <MenuIcon />
            </SheetTrigger>
            {/* The close button of the component speaks French. */}
            <SheetContent side="left" showCloseButton={false}>
                <div className="flex items-center justify-between px-4 pt-4 pl-6">
                    <SheetTitle>@crdg</SheetTitle>
                    <SheetClose
                        render={<Button variant="ghost" size="icon-sm" className={TOUCH} aria-label="Close the menu" />}
                    >
                        <XIcon />
                    </SheetClose>
                </div>
                <div className="px-4 pb-4">
                    <SiteNav onNavigate={() => setOpen(false)} />
                </div>
            </SheetContent>
        </Sheet>
    );
}
