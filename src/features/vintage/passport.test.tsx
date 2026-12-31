import { render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { LangProvider } from "@/features/shell/lang";
import { PassportBook } from "./PassportBook";

describe("PassportBook", () => {
  it("shows place drawings and one stamp count, without per-stamp unearned labels", () => {
    localStorage.setItem("soulride.lang", "mk");
    render(
      <LangProvider>
        <PassportBook />
      </LangProvider>,
    );
    expect(screen.getByText("ПАСОШ НА ВОЗАЧ")).toBeInTheDocument();
    expect(screen.getByText("0 од 5 печати")).toBeInTheDocument();
    expect(screen.queryByText("сè уште нема печат")).not.toBeInTheDocument();
    expect(screen.getByLabelText("Охрид, сè уште нема печат")).toBeInTheDocument();
    expect(screen.getByText("ОХРИД")).toBeInTheDocument();
    expect(document.querySelector(".leather-wallet__owner")?.textContent).toBe("");
  });

  it("shows the signed-in username on the owner line", async () => {
    localStorage.setItem("soulride.lang", "en");
    render(
      <LangProvider>
        <PassportBook ownerName="mira" earnedIds={["ohrid"]} />
      </LangProvider>,
    );
    expect(screen.getByText("mira")).toBeInTheDocument();
    await waitFor(() => expect(screen.getByText("1 of 5 stamps")).toBeInTheDocument());
    expect(screen.getByLabelText("Ohrid")).toBeInTheDocument();
  });
});
