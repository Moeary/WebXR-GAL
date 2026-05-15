import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { App } from "../App";

vi.mock("../vr/createVrScene", () => ({
  createVrScene: vi.fn(() => ({
    update: vi.fn(),
    dispose: vi.fn()
  }))
}));

function routeTo(pathname: string) {
  window.history.pushState({}, "", pathname);
}

describe("app smoke paths", () => {
  afterEach(() => {
    cleanup();
    routeTo("/");
  });

  it("opens the home route", () => {
    routeTo("/");
    render(<App />);

    expect(screen.getByRole("link", { name: "开始 Demo" })).toHaveAttribute("href", "/game");
    expect(screen.getByText("海风课间：海大水族恋爱物语")).toBeInTheDocument();
  });

  it("plays through the first game choice branch", () => {
    routeTo("/game");
    render(<App />);

    fireEvent.click(screen.getByRole("button", { name: "推进对白" }));
    fireEvent.click(screen.getByRole("button", { name: "推进对白" }));
    fireEvent.click(screen.getByRole("button", { name: "1道歉并请她推荐午饭" }));

    expect(screen.getByText("推、推荐？那就二食堂二楼吧。别误会，我只是熟悉路线。")).toBeInTheDocument();
  });

  it("opens the VR route shell without creating a real WebGL renderer", async () => {
    routeTo("/vr");
    render(<App />);

    expect(await screen.findByRole("link", { name: "返回首页" })).toHaveAttribute("href", "/");
  });
});
