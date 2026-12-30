'use client';

import { useState } from 'react';
import { Modal } from '@/components/crdg/modal';
import { Button } from '@/components/ui/button';

export default function ModalExample() {
    const [open, setOpen] = useState(false);
    const close = () => setOpen(false);

    return (
        <>
            <Button variant="outline" onClick={() => setOpen(true)}>
                Leave the household
            </Button>
            <Modal
                open={open}
                onClose={close}
                title="Leave the household?"
                description="You lose sight of the shared accounts. Someone in the household can invite you again."
            >
                <div className="flex justify-end gap-2">
                    <Button variant="outline" onClick={close}>
                        Stay
                    </Button>
                    <Button onClick={close}>Leave</Button>
                </div>
            </Modal>
        </>
    );
}
