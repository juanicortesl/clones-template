import fs from "node:fs/promises";
import { nf } from "@/types/utils";

export async function extractZodSchemasFromFiles(
  filePaths: string[],
  filter?: RegExp,
): Promise<string> {
  const fileContents = await Promise.all(
    filePaths.map((filePath) => extractZodSchemasFromFile(filePath, filter)),
  );
  return fileContents.join("\n\n");
}

// TODO(REVIEW)
export async function extractZodSchemasFromFile(
  filePath: string,
  filter?: RegExp,
): Promise<string> {
  const fileContent = await fs.readFile(filePath, "utf8");

  const schemas: string[] = [];

  // Match schema declarations that end with "Schema"
  const schemaRegex = /^(\s*)(export\s+)?const\s+(\w+Schema)\s*=/gm;
  let match;

  while ((match = schemaRegex.exec(fileContent)) !== null) {
    const startIndex = match.index;
    const variableName = nf(match[3]);
    if (filter != null && !filter.test(variableName)) {
      continue;
    }

    // Find the end of the schema definition by counting brackets
    let endIndex = startIndex + match[0].length;
    let depth = 0;
    let inString = false;
    let stringChar = "";
    let escaped = false;

    for (let i = endIndex; i < fileContent.length; i++) {
      const char = fileContent[i];
      const prevChar = i > 0 ? fileContent[i - 1] : "";

      // Handle string literals
      if (!escaped && (char === '"' || char === "'" || char === "`")) {
        if (!inString) {
          inString = true;
          stringChar = char;
        } else if (char === stringChar) {
          inString = false;
          stringChar = "";
        }
      }

      // Track escape sequences
      escaped = !escaped && prevChar === "\\";

      if (inString) {
        continue;
      }

      // Count brackets when not in a string
      if (char === "(" || char === "{" || char === "[") {
        depth++;
      } else if (char === ")" || char === "}" || char === "]") {
        depth--;
      } else if (depth === 0 && char === ";") {
        endIndex = i + 1;
        break;
      }
    }

    // Extract the full schema definition
    const schemaDefinition = fileContent.slice(startIndex, endIndex).trim();
    schemas.push(schemaDefinition);
  }

  return schemas.join("\n\n");
}
