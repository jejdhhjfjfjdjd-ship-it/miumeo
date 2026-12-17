// api/index.js — cửa ngõ cho Vercel Serverless Function.
// Nhận mọi request (nhờ vercel.json rewrite) rồi đẩy vào router của server.js.
import { handler } from "../server.js";
import * as db from "../lib/db.js";

export const config = { runtime: "nodejs" };

export default async function vercelHandler(req, res) {
  // Serverless: mỗi lần chạy có thể là instance khác → nạp lại dữ liệu mới nhất từ Redis.
  await db.hydrate();

  // Hoãn việc kết thúc response cho tới khi dữ liệu đã ghi lên kho bền.
  const origEnd = res.end.bind(res);
  let ending = false;
  res.end = (...args) => {
    if (ending) return res;
    ending = true;
    db.persist()
      .catch((err) => console.error("[vercel] persist failed:", err.message))
      .finally(() => origEnd(...args));
    return res;
  };

  handler(req, res);
}
