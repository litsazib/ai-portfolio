const { PDFParse } = require("pdf-parse");
const mammoth = require("mammoth");
const fs = require("fs");

async function extractText(file) {
  const ext = file.originalname.split(".").pop().toLowerCase();

  if (ext === "pdf") {
    const buffer = fs.readFileSync(file.path);
    const parser = new PDFParse({ data: buffer });

    try {
      const result = await parser.getText();
      return result.text || "";
    } finally {
      await parser.destroy();
    }
  }

  if (ext === "docx") {
    const result =
      await mammoth.extractRawText({
        path: file.path
      });

    return result.value;
  }

  if (ext === "txt") {
    return fs.readFileSync(file.path, "utf8");
  }

  return "";
}

module.exports = extractText;