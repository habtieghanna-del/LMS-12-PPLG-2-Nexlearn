"use client";

import { useState } from "react";
import { ErrorText, Panel } from "@/components/ui";

type PracticeTask = {
  id: string;
  judul: string;
  deskripsi: string;
  deadline: string | null;
  status: string;
  kelas: string;
};

export default function TaskPracticeList({
  initialTasks,
  roleLabel,
}: {
  initialTasks: PracticeTask[];
  roleLabel: string;
}) {
  const [tasks, setTasks] = useState(initialTasks);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState<string | null>(null);

  async function submit(task: PracticeTask) {
    setSaving(task.id);
    setErrors((previous) => ({ ...previous, [task.id]: "" }));
    try {
      const response = await fetch(`/api/tugas/${task.id}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isiJawaban: answers[task.id] ?? "" }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Gagal mengirim jawaban.");
      setTasks((previous) =>
        previous.map((item) =>
          item.id === task.id ? { ...item, status: "Sudah Dikumpulkan" } : item
        )
      );
    } catch (error) {
      setErrors((previous) => ({
        ...previous,
        [task.id]: error instanceof Error ? error.message : "Gagal mengirim jawaban.",
      }));
    } finally {
      setSaving(null);
    }
  }

  if (!tasks.length) {
    return <p className="text-[#8a8582]">Belum ada tugas untuk dicoba.</p>;
  }

  return (
    <div className="space-y-4">
      {tasks.map((task) => {
        const alreadySubmitted = task.status === "Sudah Dikumpulkan";
        return (
          <Panel key={task.id}>
            <h2 className="m-0 text-xl text-white">{task.judul}</h2>
            <p className="mt-2 text-sm text-[#c0bab8]">{task.deskripsi}</p>
            <p className="mt-2 text-sm text-[#8a8582]">
              {task.kelas} · {task.deadline ? new Date(task.deadline).toLocaleString("id-ID") : "Tanpa deadline"}
            </p>
            {alreadySubmitted ? (
              <p className="mt-4 text-sm text-[#38f254]">Jawaban percobaan akun ini sudah dikumpulkan.</p>
            ) : (
              <>
                <label className="mt-4 block text-sm text-[#c0bab8]" htmlFor={`answer-${task.id}`}>
                  Jawaban sebagai akun {roleLabel}
                </label>
                <textarea
                  id={`answer-${task.id}`}
                  value={answers[task.id] ?? ""}
                  onChange={(event) =>
                    setAnswers((previous) => ({ ...previous, [task.id]: event.target.value }))
                  }
                  rows={4}
                  className="mt-2 w-full rounded-[10px] border-2 border-[#8a8582] bg-[#122535] px-3 py-2 text-white focus:border-[#38e0f2] focus:outline-none"
                />
                <ErrorText>{errors[task.id]}</ErrorText>
                <button
                  type="button"
                  disabled={saving === task.id}
                  onClick={() => submit(task)}
                  className="mt-3 min-h-11 rounded-full border-2 border-[#38e0f2] bg-[rgba(64,156,233,0.34)] px-5 py-2 text-[#38e0f2] disabled:opacity-60"
                >
                  {saving === task.id ? "Mengirim..." : "Kirim percobaan"}
                </button>
              </>
            )}
          </Panel>
        );
      })}
    </div>
  );
}
