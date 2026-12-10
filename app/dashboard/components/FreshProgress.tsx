"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/**
 * Ask the server for the dashboard data again after the page opens.
 * The reader saves as you type, so the book list shows the newest progress
 * also when you come back with the browser Back button or a cached page.
 */
export default function FreshProgress() {
    const router = useRouter();

    useEffect(() => {
        router.refresh();
    }, [router]);

    return null;
}
