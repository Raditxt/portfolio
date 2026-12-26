"use client";

// Deep import: barrel drei tidak ter-tree-shake dan menyeret stats.js ke bundle production.
import { OrbitControls } from "@react-three/drei/core/OrbitControls";
import { Canvas, useThree } from "@react-three/fiber";
import dynamic from "next/dynamic";
import { type ComponentType, useCallback, useLayoutEffect, useRef, useState } from "react";
import { ACESFilmicToneMapping, type OrthographicCamera } from "three";
import { BENDA, type BendaId } from "@/kamar/benda";
import { intensitasR128 } from "@/kamar/cahaya";
import { frustumIso, HOME, OFFSET_KAMERA, ZOOM } from "@/kamar/kamera";
import { BendaInteraktif, Picking } from "./BendaInteraktif";
import { Bingkai } from "./Bingkai";
import { FokusKamera } from "./FokusKamera";
import { HP } from "./HP";
import { Jendela } from "./Jendela";
import { Jubah } from "./Jubah";
import { Kasur } from "./Kasur";
import { Latar } from "./Latar";
import { Kursi } from "./Kursi";
import { LampuDinding } from "./LampuDinding";
import { LampuTumbler } from "./LampuTumbler";
import { Laptop } from "./Laptop";
import { LingkaranSihir } from "./LingkaranSihir";
import { Meja } from "./Meja";
import { Panji } from "./Panji";
import { PetaEkspedisi } from "./PetaEkspedisi";
import { PasangBertahap, Persiapan } from "./Persiapan";
import { PotHerba } from "./PotHerba";
import { RakGrimoire } from "./RakGrimoire";
import { RakPedang } from "./RakPedang";
import { Sheet } from "./Sheet";
import { Shell } from "./Shell";
import { TongkatKristal } from "./TongkatKristal";
import { TongPeti } from "./TongPeti";
import { TombolJeda } from "./TombolJeda";
import { useGerakKurang } from "./useGerakKurang";

// Hanya di preview Vercel; di build lain konstan false sehingga Stats tidak masuk bundle.
const StatsPreview =
  process.env.NEXT_PUBLIC_VERCEL_ENV === "preview"
    ? dynamic(() => import("@react-three/drei/core/Stats").then((m) => m.Stats), { ssr: false })
    : null;

const SORE = {
  sun: "#FFC58A",
  sunI: 1.0,
  sunPos: [-4, 9, -12] as const,
  langit: "#D8C8FF",
  tanah: "#2A2018",
  hemi: 0.55,
  exposure: 1.05,
};

const KOMPONEN_BENDA: Record<BendaId, ComponentType> = {
  jendela: Jendela,
  petaEkspedisi: PetaEkspedisi,
  laptop: Laptop,
  rakGrimoire: RakGrimoire,
  hp: HP,
};

function KameraIso() {
  const get = useThree((s) => s.get);
  const { width, height } = useThree((s) => s.size);
  useLayoutEffect(() => {
    const camera = get().camera as OrthographicCamera;
    Object.assign(camera, frustumIso(width, height));
    camera.updateProjectionMatrix();
  }, [get, width, height]);
  return null;
}

export default function Kamar() {
  const [siap, setSiap] = useState(false);
  const [bisaDigambar, setBisaDigambar] = useState(false);
  const mulaiGambar = useCallback(() => setBisaDigambar(true), []);
  const tandaiSiap = useCallback(() => setSiap(true), []);
  const [hover, setHover] = useState<BendaId | null>(null);
  const [terbuka, setTerbuka] = useState<BendaId | null>(null);
  const [tinggiSheet, setTinggiSheet] = useState(0);
  const label = useRef(new Map<BendaId, HTMLButtonElement | null>());
  const gerakKurang = useGerakKurang();
  const [latarDijeda, setLatarDijeda] = useState(false);

  // Dinaikkan tiap buka/tutup, juga saat memilih lagi Benda yang sama (state `terbuka` tidak berubah).
  const [permintaanFokus, setPermintaanFokus] = useState(0);
  const pilih = useCallback((benda: BendaId | null) => {
    setTerbuka(benda);
    setPermintaanFokus((n) => n + 1);
  }, []);

  const tutup = useCallback(() => {
    if (terbuka === null) return;
    pilih(null);
    label.current.get(terbuka)?.focus({ preventScroll: true });
  }, [terbuka, pilih]);
  const klikCanvas = useCallback((benda: BendaId | null) => (benda ? pilih(benda) : tutup()), [pilih, tutup]);

  return (
    <Bingkai siap={siap}>
      <Latar dijeda={latarDijeda} />
      <Canvas
        legacy
        orthographic
        // Frame pertama menunggu shader; kalau tidak, menggambar memaksa kompilasi selesai di thread utama.
        // Sesudahnya hanya digambar saat ada yang berubah: gerak di useFrame harus meminta frame sendiri (useBangunkan).
        frameloop={bisaDigambar ? "demand" : "never"}
        shadows="percentage"
        dpr={[1, 2]}
        // isolate: z-index Label tidak bersaing dengan Sheet. clip: fokus ke Label di luar layar tidak menggulung canvas.
        style={{ isolation: "isolate", overflow: "clip" }}
        camera={{
          position: [HOME[0] + OFFSET_KAMERA[0], HOME[1] + OFFSET_KAMERA[1], HOME[2] + OFFSET_KAMERA[2]],
          near: 0.1,
          far: 100,
          manual: true,
        }}
        gl={{ antialias: true, alpha: true, toneMapping: ACESFilmicToneMapping, toneMappingExposure: SORE.exposure }}
      >
        <KameraIso />
        <OrbitControls
          makeDefault
          target={HOME}
          // Reduced motion: kamera berhenti begitu jari/mouse dilepas, tanpa meluncur.
          enableDamping={!gerakKurang}
          dampingFactor={0.08}
          enablePan={false}
          minAzimuthAngle={0.08}
          maxAzimuthAngle={Math.PI / 2 - 0.08}
          minPolarAngle={0.55}
          maxPolarAngle={1.25}
          minZoom={ZOOM.min}
          maxZoom={ZOOM.maks}
          rotateSpeed={0.6}
        />
        <FokusKamera benda={terbuka} tinggiSheet={tinggiSheet} permintaan={permintaanFokus} />
        <hemisphereLight args={[SORE.langit, SORE.tanah, intensitasR128(SORE.hemi)]} />
        <directionalLight
          color={SORE.sun}
          intensity={intensitasR128(SORE.sunI)}
          position={SORE.sunPos}
          castShadow
          shadow-mapSize={[1024, 1024]}
          shadow-camera-left={-9}
          shadow-camera-right={9}
          shadow-camera-top={9}
          shadow-camera-bottom={-9}
          shadow-camera-near={1}
          shadow-camera-far={40}
          shadow-bias={-0.0008}
        />
        <directionalLight color="#b9a7ff" intensity={intensitasR128(0.4)} position={[10, 8, 8]} />
        <PasangBertahap>
          <Shell />
          <Picking setHover={setHover} klik={klikCanvas}>
            {BENDA.map((benda) => {
              const Benda = KOMPONEN_BENDA[benda];
              return (
                <BendaInteraktif
                  key={benda}
                  benda={benda}
                  aktif={benda === hover || benda === terbuka}
                  buka={pilih}
                  setHover={setHover}
                  refLabel={(el) => {
                    label.current.set(benda, el);
                  }}
                >
                  <Benda />
                </BendaInteraktif>
              );
            })}
          </Picking>
          <Meja />
          <Kursi />
          <Panji />
          <RakPedang />
          <Jubah />
          <TongkatKristal />
          <TongPeti />
          <PotHerba />
          <LingkaranSihir />
          <LampuDinding />
          <LampuTumbler />
          <Kasur />
          <Persiapan mulai={mulaiGambar} selesai={tandaiSiap} />
        </PasangBertahap>
      </Canvas>
      {/* Reduced motion: Latar sudah diam, jadi tidak ada yang perlu dijeda. */}
      {!gerakKurang && <TombolJeda dijeda={latarDijeda} ubah={() => setLatarDijeda((d) => !d)} />}
      {terbuka && <Sheet benda={terbuka} tutup={tutup} ukur={setTinggiSheet} />}
      {StatsPreview && <StatsPreview />}
    </Bingkai>
  );
}
