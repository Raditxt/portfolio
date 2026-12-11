"use client";

import dynamic from "next/dynamic";

export const KamarMuat = dynamic(() => import("./Kamar"), { ssr: false });
