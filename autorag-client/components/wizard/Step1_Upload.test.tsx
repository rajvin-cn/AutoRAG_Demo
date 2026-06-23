import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";

import { Step1_Upload } from "@/components/wizard/Step1_Upload";
import { initialWizardState } from "@/lib/wizard";

const IDLE = initialWizardState().upload;

function fileInput(container: HTMLElement): HTMLInputElement {
  const input = container.querySelector('input[type="file"]');
  if (!input) throw new Error("file input not found");
  return input as HTMLInputElement;
}

describe("Step1_Upload", () => {
  it("calls onUpload for an accepted file type", () => {
    const onUpload = vi.fn();
    const { container } = render(<Step1_Upload upload={IDLE} onUpload={onUpload} />);
    const file = new File(["hello"], "notes.txt", { type: "text/plain" });
    fireEvent.change(fileInput(container), { target: { files: [file] } });
    expect(onUpload).toHaveBeenCalledWith(file);
  });

  it("rejects an unsupported file type without calling onUpload", () => {
    const onUpload = vi.fn();
    const { container } = render(<Step1_Upload upload={IDLE} onUpload={onUpload} />);
    const file = new File(["x"], "malware.exe", { type: "application/octet-stream" });
    fireEvent.change(fileInput(container), { target: { files: [file] } });
    expect(onUpload).not.toHaveBeenCalled();
    expect(screen.getByRole("alert")).toHaveTextContent(/unsupported file type/i);
  });

  it("surfaces ingest results (chunks + PII categories)", () => {
    const upload = {
      status: "done" as const,
      fileName: "notes.txt",
      error: null,
      result: {
        document_id: "doc-abc-123456",
        chunk_count: 12,
        pii_detected: ["email", "phone"],
        job_id: "job-xyz-1",
        status: "completed" as const,
      },
    };
    render(<Step1_Upload upload={upload} onUpload={vi.fn()} />);
    expect(screen.getByText(/12 chunks/)).toBeInTheDocument();
    expect(screen.getByText(/PII masked: email, phone/)).toBeInTheDocument();
  });
});
