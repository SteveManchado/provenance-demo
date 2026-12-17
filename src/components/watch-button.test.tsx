import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useWatchlist } from "@/lib/store/watchlist";
import { WatchButton } from "./watch-button";

const artwork = { id: "aw-0001", title: "Quiet Harbour", artist: "Elena Varga", valuationAtAdd: 120_000 };

describe("WatchButton", () => {
  beforeEach(() => useWatchlist.getState().clear());

  it("adds and removes the work from the watchlist", async () => {
    const user = userEvent.setup();
    render(<WatchButton artwork={artwork} />);

    const button = screen.getByRole("button", { name: /add to watchlist/i });
    expect(button).toHaveAttribute("aria-pressed", "false");

    await user.click(button);
    expect(screen.getByRole("button", { name: /watching/i })).toHaveAttribute("aria-pressed", "true");
    expect(useWatchlist.getState().items["aw-0001"]).toMatchObject({ title: "Quiet Harbour", valuationAtAdd: 120_000 });

    await user.click(screen.getByRole("button", { name: /watching/i }));
    expect(useWatchlist.getState().items).toEqual({});
  });
});
