import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { type OrthographicCamera, Vector3 } from "three";
import type { OrbitControls } from "three-stdlib";
import { type BendaId, bidikBenda } from "@/kamar/benda";
import { BIDIKAN_HOME, type Bidikan, dekati, faktorLerp, offsetNol } from "@/kamar/kamera";
import { useBangunkan } from "./useBangunkan";
import { useGerakKurang } from "./useGerakKurang";

function terapkanOffset(camera: OrthographicCamera, lebar: number, tinggi: number, offset: Bidikan["offset"]) {
  if (offsetNol(offset)) camera.clearViewOffset();
  else camera.setViewOffset(lebar, tinggi, offset[0], offset[1], lebar, tinggi);
  camera.updateProjectionMatrix();
}

type Props = {
  benda: BendaId | null;
  tinggiSheet: number;
  permintaan: number;
};

export function FokusKamera({ benda, tinggiSheet, permintaan }: Props) {
  const { width, height } = useThree((s) => s.size);
  const get = useThree((s) => s.get);
  const controls = useThree((s) => s.controls) as OrbitControls | null;
  const offset = useRef<Bidikan["offset"]>([0, 0]);
  const jalan = useRef(false);
  const diganggu = useRef(false);
  const geser = useMemo(() => new Vector3(), []);
  const gerakKurang = useGerakKurang();
  const bangunkan = useBangunkan();

  const tujuan = useMemo(
    () => (benda ? bidikBenda(benda, { lebar: width, tinggi: height, tinggiSheet }) : BIDIKAN_HOME),
    [benda, width, height, tinggiSheet],
  );

  // Pilihan pengunjung selalu menang, termasuk memilih lagi Benda yang sedang dibidik.
  useEffect(() => {
    jalan.current = true;
    diganggu.current = false;
    bangunkan();
  }, [permintaan, bangunkan]);

  // Layar atau tinggi Sheet berubah: ikuti, kecuali pengunjung sudah memutar/zoom sendiri.
  useEffect(() => {
    if (diganggu.current) return;
    jalan.current = true;
    bangunkan();
  }, [tujuan, bangunkan]);

  // Sama dengan prototipe: memutar atau zoom sendiri menghentikan gerak kamera.
  useEffect(() => {
    if (!controls) return;
    const berhenti = () => {
      jalan.current = false;
      diganggu.current = true;
    };
    controls.addEventListener("start", berhenti);
    return () => controls.removeEventListener("start", berhenti);
  }, [controls]);

  // setViewOffset menyimpan ukuran layar, jadi harus diulang saat ukuran berubah.
  useLayoutEffect(() => {
    terapkanOffset(get().camera as OrthographicCamera, width, height, offset.current);
  }, [get, width, height]);

  useFrame((state, dt) => {
    if (!jalan.current || !controls) return;
    // Juga di frame terakhir: Label membaca kamera sebelum digeser di sini, jadi butuh satu frame lagi.
    state.invalidate();
    const camera = state.camera as OrthographicCamera;
    const dari: Bidikan = { target: controls.target.toArray(), zoom: camera.zoom, offset: offset.current };
    const { bidikan, sampai } = dekati(dari, tujuan, faktorLerp(dt, gerakKurang));
    // Kamera ikut digeser sejauh target, supaya sudut pandang yang dipilih pengunjung tidak berubah.
    geser.set(...bidikan.target).sub(controls.target);
    camera.position.add(geser);
    controls.target.add(geser);
    camera.zoom = bidikan.zoom;
    offset.current = bidikan.offset;
    terapkanOffset(camera, width, height, bidikan.offset);
    if (sampai) jalan.current = false;
  });

  return null;
}
