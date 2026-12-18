import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import OnboardingPage from "@/app/(auth)/onboarding/page";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
}));
vi.mock("@/store/auth-store", () => ({
  useAuthStore: (selector: (s: { jwt: string | null }) => unknown) =>
    selector({ jwt: "token" }),
}));
vi.mock("@/lib/api/auth", () => ({ updateProfile: vi.fn() }));
vi.mock("@/components/shared/toast", () => ({
  useToastContext: () => ({ addToast: vi.fn() }),
}));

function announcer() {
  return screen.getByTestId("onboarding-step-announcer");
}

describe("OnboardingPage step announcements", () => {
  it("exposes a polite, atomic live region that is silent on first load", () => {
    render(<OnboardingPage />);
    const region = announcer();
    expect(region).toHaveAttribute("aria-live", "polite");
    expect(region).toHaveAttribute("aria-atomic", "true");
    expect(region).toHaveAttribute("role", "status");
    expect(region).toHaveTextContent("");
  });

  it("announces the new step title and description on each transition", () => {
    render(<OnboardingPage />);

    fireEvent.change(screen.getByPlaceholderText("Your display name"), {
      target: { value: "Ada" },
    });
    fireEvent.click(screen.getByRole("button", { name: /continue/i }));
    expect(announcer()).toHaveTextContent(
      "Step 2 of 4: Learning Goals. Select what you want to achieve (pick up to 3)."
    );

    fireEvent.click(screen.getByRole("button", { name: "Explore Soroban" }));
    fireEvent.click(screen.getByRole("button", { name: /continue/i }));
    expect(announcer()).toHaveTextContent("Step 3 of 4: Your Preferences.");

    fireEvent.click(screen.getByRole("button", { name: "Back" }));
    expect(announcer()).toHaveTextContent("Step 2 of 4: Learning Goals.");
  });

  it("keeps the step-1 Continue button disabled until the name is valid", () => {
    render(<OnboardingPage />);
    expect(screen.getByRole("button", { name: /continue/i })).toBeDisabled();
    fireEvent.change(screen.getByPlaceholderText("Your display name"), {
      target: { value: "Ada" },
    });
    expect(screen.getByRole("button", { name: /continue/i })).toBeEnabled();
  });
});
