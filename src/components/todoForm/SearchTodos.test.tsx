import { useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import SearchTodos from "./SearchTodos";

const Harness = () => {
  const [searchText, setSearchText] = useState("");
  return <SearchTodos searchText={searchText} setSearchText={setSearchText} />;
};

describe("SearchTodos", () => {
  it("入力した文字が検索欄に反映される", async () => {
    render(<Harness />);
    const user = userEvent.setup();

    const input = screen.getByPlaceholderText("タスクを検索する。");
    await user.type(input, "買い物");

    expect(input).toHaveValue("買い物");
  });

  it("クリアボタンで入力が空になる", async () => {
    render(<Harness />);
    const user = userEvent.setup();

    const input = screen.getByPlaceholderText("タスクを検索する。");
    await user.type(input, "買い物");
    await user.click(screen.getByRole("button", { name: "検索をクリア" }));

    expect(input).toHaveValue("");
  });
});
