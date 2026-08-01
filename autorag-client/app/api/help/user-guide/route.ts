import { readFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";

/**
 * Serves the real User Guide source Markdown for download from the Help
 * page's "User Guide" tab -- reads the same file rendered in-app
 * (project_docs/7_UserGuide/AutoRAG_User_Guide_v1_0.md), never a copy.
 */
export async function GET() {
  const filePath = path.join(process.cwd(), "..", "project_docs", "7_UserGuide", "AutoRAG_User_Guide_v1_0.md");
  try {
    const content = await readFile(filePath, "utf-8");
    return new NextResponse(content, {
      headers: {
        "Content-Type": "text/markdown; charset=utf-8",
        "Content-Disposition": 'attachment; filename="AutoRAG_User_Guide_v1_0.md"',
      },
    });
  } catch {
    return NextResponse.json({ error: "User Guide not found" }, { status: 404 });
  }
}
