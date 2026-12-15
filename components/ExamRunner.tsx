"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Panel, ErrorText, OutlineButton, textareaCls } from "@/components/ui";

function formatWaktu(detik) {
  const m = Math.floor(detik / 60).toString().padStart(2, "0");
  const s = Math.floor(detik % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

function hasAnswer(answer) {
  return Array.isArray(answer) ? answer.length > 0 : typeof answer === "string" && answer.trim().length > 0;
}

export default function ExamRunner({
  ujianId,
  ujian,
  soal,
  initialAnswers = {},
  initialSeconds = 0,
  returnPath = "/dashboard/siswa/ujian",
}) {
  const router = useRouter();
  const [jawaban, setJawaban] = useState(initialAnswers);
  const [sisaDetik, setSisaDetik] = useState(initialSeconds);
  const [ready, setReady] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [hasil, setHasil] = useState(null);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(true);
  const submittedRef = useRef(false);
  const startRef = useRef(false);
  const jawabanRef = useRef(initialAnswers);
  const saveQueueRef = useRef(Promise.resolve());
  jawabanRef.current = jawaban;

  useEffect(() => {
    if (startRef.current) return;
    startRef.current = true;
    fetch(`/api/ujian/${ujianId}/start`, { method: "POST" })
      .then(async (response) => {
        const data = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(data.error || "Gagal memulai ujian.");
        if (data.alreadySubmitted) {
          submittedRef.current = true;
          setHasil(data.hasil?.skor == null ? { ...data.hasil, menungguPenilaian: true } : data.hasil);
          return;
        }
        setJawaban(data.jawaban || initialAnswers);
        jawabanRef.current = data.jawaban || initialAnswers;
        setSisaDetik(data.sisaDetik);
        setReady(true);
      })
      .catch((cause) => {
        setError(cause instanceof Error ? cause.message : "Gagal memulai ujian.");
        startRef.current = false;
      });
  }, [ujianId, initialAnswers]);

  useEffect(() => {
    if (!ready || hasil || sisaDetik <= 0) return;
    const interval = setInterval(() => setSisaDetik((value) => Math.max(0, value - 1)), 1000);
    return () => clearInterval(interval);
  }, [ready, hasil, sisaDetik > 0]);

  async function handleSubmit() {
    if (!ready || submittedRef.current) return;
    submittedRef.current = true;
    setSubmitting(true);
    setError("");
    try {
      await saveQueueRef.current.catch(() => undefined);
      const response = await fetch(`/api/ujian/${ujianId}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jawaban: jawabanRef.current }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "Gagal mengirim jawaban.");
      setHasil(data.skor == null ? { ...data, menungguPenilaian: true } : data);
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Gagal mengirim jawaban.");
      submittedRef.current = false;
    } finally {
      setSubmitting(false);
    }
  }

  useEffect(() => {
    if (ready && sisaDetik === 0 && !submittedRef.current) void handleSubmit();
  }, [ready, sisaDetik]);

  useEffect(() => {
    if (!ready || submitting || hasil) return;
    const timeout = setTimeout(() => {
      setSaved(false);
      const snapshot = jawabanRef.current;
      saveQueueRef.current = saveQueueRef.current
        .catch(() => undefined)
        .then(async () => {
          const response = await fetch(`/api/ujian/${ujianId}/submit`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ jawaban: snapshot }),
          });
          const data = await response.json().catch(() => ({}));
          if (!response.ok) {
            if (data.result) {
              submittedRef.current = true;
              setHasil(data.result.skor == null ? { ...data.result, menungguPenilaian: true } : data.result);
              return;
            }
            throw new Error(data.error || "Gagal menyimpan jawaban.");
          }
          setSaved(true);
        })
        .catch((cause) => setError(cause instanceof Error ? cause.message : "Gagal menyimpan jawaban."));
    }, 500);
    return () => clearTimeout(timeout);
  }, [jawaban, ready, submitting, hasil, ujianId]);

  function setAnswer(questionId, value) {
    setJawaban((current) => ({ ...current, [questionId]: value }));
  }

  if (hasil) {
    return (
      <Panel className="text-center max-w-md mx-auto !p-8">
        <p className="text-[#8a8582] text-lg mb-1">Jawaban sudah dikumpulkan</p>
        {hasil.skor == null || hasil.menungguPenilaian ? (
          <p className="text-white text-base mb-6">Jawaban esai sedang menunggu penilaian guru.</p>
        ) : (
          <>
            <p className="text-[#38e0f2] text-[56px] leading-none mb-3">{hasil.skor}</p>
            <p className="text-[#8a8582] text-base mb-6">Benar {hasil.jumlahBenar} dari {hasil.jumlahSoal} soal</p>
          </>
        )}
        <OutlineButton type="button" onClick={() => { router.push(returnPath); router.refresh(); }}>
          Kembali ke asesmen
        </OutlineButton>
      </Panel>
    );
  }

  const terjawab = Object.values(jawaban).filter(hasAnswer).length;
  return (
    <div>
      <div className="sticky top-0 z-10 mb-5 flex items-center justify-between rounded-[10px] border border-[rgba(56,224,242,0.44)] bg-[#122535] px-5 py-3">
        <div>
          <p className="text-lg text-white">{ujian.judul}</p>
          <p className="text-sm text-[#8a8582]">{terjawab} dari {soal.length} soal terjawab · {saved ? "Tersimpan" : "Menyimpan..."}</p>
        </div>
        <div className={`text-2xl tabular-nums ${sisaDetik <= 30 ? "text-[#f25438]" : "text-[#38e0f2]"}`}>
          {ready ? formatWaktu(sisaDetik) : "Memuat"}
        </div>
      </div>

      <ErrorText>{error}</ErrorText>
      <div className="mt-4 space-y-4">
        {soal.map((question, index) => (
          <Panel key={question.id}>
            <p className="mb-3 text-lg text-white">{index + 1}. {question.pertanyaan}</p>
            {question.tipe === "ESSAY" ? (
              <textarea
                className={textareaCls}
                rows={5}
                value={typeof jawaban[question.id] === "string" ? jawaban[question.id] : ""}
                onChange={(event) => setAnswer(question.id, event.target.value)}
                disabled={!ready || submitting}
                aria-label={`Jawaban esai nomor ${index + 1}`}
              />
            ) : (
              <div className="space-y-2">
                {question.pilihan.map((option) => {
                  const selected = question.tipe === "CHECKBOX"
                    ? Array.isArray(jawaban[question.id]) && jawaban[question.id].includes(option.id)
                    : jawaban[question.id] === option.id;
                  return (
                    <label
                      key={option.id}
                      className={`flex cursor-pointer items-center gap-3 rounded-[10px] border-2 px-3 py-2.5 text-base ${
                        selected ? "border-[#38e0f2] bg-[rgba(64,156,233,0.34)] text-white" : "border-[#8a8582] text-[#d9d9d9] hover:border-[#38e0f2]"
                      }`}
                    >
                      <input
                        type={question.tipe === "CHECKBOX" ? "checkbox" : "radio"}
                        name={`soal-${question.id}`}
                        checked={selected}
                        disabled={!ready || submitting}
                        onChange={() => {
                          if (question.tipe === "CHECKBOX") {
                            const current = Array.isArray(jawaban[question.id]) ? jawaban[question.id] : [];
                            setAnswer(question.id, selected ? current.filter((id) => id !== option.id) : [...current, option.id]);
                          } else {
                            setAnswer(question.id, option.id);
                          }
                        }}
                        className="accent-[#38e0f2]"
                      />
                      {option.teks}
                    </label>
                  );
                })}
              </div>
            )}
          </Panel>
        ))}
      </div>
      <button
        type="button"
        onClick={() => void handleSubmit()}
        disabled={!ready || submitting}
        className="mt-6 h-[58px] w-full rounded-[10px] border border-[#409ce9] text-2xl text-[#0f1524] shadow-[2px_4px_13px_0px_rgba(194,110,243,0.47)] disabled:cursor-not-allowed disabled:opacity-60"
        style={{ backgroundImage: "linear-gradient(67.15deg, rgb(64, 156, 233) 11.67%, rgb(154, 181, 204) 62.6%, rgb(194, 110, 243) 93.98%)" }}
      >
        {submitting ? "Mengirim..." : "Selesai & kumpulkan jawaban"}
      </button>
    </div>
  );
}
