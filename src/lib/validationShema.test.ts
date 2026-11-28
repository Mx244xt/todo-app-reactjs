import { describe, expect, it } from "vitest";
import {
  emailValidationShema,
  newAccountFormValidationShema,
  todoValidationShema,
} from "./validationShema";

describe("todoValidationShema（タスク入力）", () => {
  it("通常のタスク名を受け付ける", () => {
    const result = todoValidationShema.safeParse({ todo: "牛乳を買う" });
    expect(result.success).toBe(true);
  });

  it("空文字はエラーになる", () => {
    const result = todoValidationShema.safeParse({ todo: "" });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe("１文字以上入力してください。");
    }
  });

  it("100文字ちょうどは受け付ける", () => {
    const result = todoValidationShema.safeParse({ todo: "あ".repeat(100) });
    expect(result.success).toBe(true);
  });

  it("101文字はエラーになる", () => {
    const result = todoValidationShema.safeParse({ todo: "あ".repeat(101) });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe("100文字以内で入力してください。");
    }
  });
});

describe("emailValidationShema（メールアドレス）", () => {
  it("正しい形式を受け付ける", () => {
    const result = emailValidationShema.safeParse({ email: "user@example.com" });
    expect(result.success).toBe(true);
  });

  it("空文字はエラーになる", () => {
    const result = emailValidationShema.safeParse({ email: "" });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe("メールアドレスを入力してください。");
    }
  });

  it("形式が違うとエラーになる", () => {
    const result = emailValidationShema.safeParse({ email: "not-an-email" });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe("メールアドレス形式で入力してください。");
    }
  });
});

describe("newAccountFormValidationShema（アカウント作成）", () => {
  const valid = {
    email: "user@example.com",
    password: "Abcdefg1",
    passwordConfirm: "Abcdefg1",
  };

  it("正しい入力を受け付ける", () => {
    const result = newAccountFormValidationShema.safeParse(valid);
    expect(result.success).toBe(true);
  });

  it("パスワード確認が一致しないとエラーになる", () => {
    const result = newAccountFormValidationShema.safeParse({
      ...valid,
      passwordConfirm: "Abcdefg2",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe("パスワードとパスワード確認が一致しません");
    }
  });

  it("条件を満たさないパスワードはエラーになる", () => {
    const result = newAccountFormValidationShema.safeParse({
      ...valid,
      password: "abcdefgh",
      passwordConfirm: "abcdefgh",
    });
    expect(result.success).toBe(false);
  });
});
