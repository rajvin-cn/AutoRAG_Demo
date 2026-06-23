import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";

import { WizardShell } from "@/components/wizard/WizardShell";

function setup(overrides: Partial<React.ComponentProps<typeof WizardShell>> = {}) {
  const props: React.ComponentProps<typeof WizardShell> = {
    currentStep: 2,
    canAdvance: true,
    submitting: false,
    error: null,
    onBack: vi.fn(),
    onNext: vi.fn(),
    children: <div>step body</div>,
    ...overrides,
  };
  render(<WizardShell {...props} />);
  return props;
}

describe("WizardShell", () => {
  it("renders all six steps and the active body", () => {
    setup();
    expect(screen.getByText("Upload")).toBeInTheDocument();
    expect(screen.getByText("Review & Deploy")).toBeInTheDocument();
    expect(screen.getByText("step body")).toBeInTheDocument();
  });

  it("disables Back on the first step", () => {
    setup({ currentStep: 1 });
    expect(screen.getByRole("button", { name: /back/i })).toBeDisabled();
  });

  it("disables Next when the step cannot advance", () => {
    setup({ canAdvance: false });
    expect(screen.getByRole("button", { name: /next/i })).toBeDisabled();
  });

  it("fires onNext when Next is enabled and clicked", () => {
    const props = setup({ canAdvance: true });
    fireEvent.click(screen.getByRole("button", { name: /next/i }));
    expect(props.onNext).toHaveBeenCalledOnce();
  });

  it("shows Finish on the last step instead of Next", () => {
    setup({ currentStep: 6 });
    expect(screen.getByRole("button", { name: /finish/i })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /^next$/i })).not.toBeInTheDocument();
  });

  it("surfaces an inline error", () => {
    setup({ error: "Step failed" });
    expect(screen.getByRole("alert")).toHaveTextContent("Step failed");
  });
});
