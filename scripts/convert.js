const fs = require('fs');
const path = require('path');
const https = require('https');

// Helper to fetch content from a URL
function fetchUrl(url) {
  return new Promise((resolve, reject) => {
    https.get(url, (res) => {
      if (res.statusCode < 200 || res.statusCode >= 300) {
        return reject(new Error(`Failed to fetch URL: ${url} (Status: ${res.statusCode})`));
      }
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => resolve(data));
    }).on('error', (err) => reject(err));
  });
}

// Main conversion function
async function main() {
  const args = process.argv.slice(2);
  if (args.length < 1) {
    console.error('Usage: node convert.js <input_path_or_url> [output_directory]');
    process.exit(1);
  }

  const input = args[0];
  let outputDir = args[1] || path.join(process.cwd(), 'skills');

  let content = '';

  if (input.startsWith('http://') || input.startsWith('https://')) {
    console.log(`Fetching remote skill from URL: ${input}`);
    try {
      content = await fetchUrl(input);
    } catch (err) {
      console.error(`Error fetching skill: ${err.message}`);
      process.exit(1);
    }
  } else {
    const absolutePath = path.resolve(input);
    console.log(`Reading local skill from path: ${absolutePath}`);
    try {
      const stats = fs.statSync(absolutePath);
      let skillMdPath = absolutePath;
      if (stats.isDirectory()) {
        skillMdPath = path.join(absolutePath, 'SKILL.md');
      }
      content = fs.readFileSync(skillMdPath, 'utf8');
    } catch (err) {
      console.error(`Error reading skill file: ${err.message}`);
      process.exit(1);
    }
  }

  // 1. Perform tool translation (Claude Code -> Antigravity)
  const replacements = [
    { from: /\bexecuteCommand\b/g, to: 'run_command' },
    { from: /\bviewFile\b/g, to: 'view_file' },
    { from: /\beditFile\b/g, to: 'replace_file_content' },
    { from: /\bgrep\b/g, to: 'grep_search' },
    { from: /\bglob\b/g, to: 'list_dir' },
    { from: /\bsearchWeb\b/g, to: 'search_web' },
    { from: /\bfetchUrl\b/g, to: 'read_url_content' }
  ];

  let convertedContent = content;
  for (const r of replacements) {
    convertedContent = convertedContent.replace(r.from, r.to);
  }

  // 2. Adjust system context names
  convertedContent = convertedContent.replace(/\bClaude Code\b/g, 'Antigravity');
  convertedContent = convertedContent.replace(/\bClaude\b/g, 'Antigravity');

  // 3. Extract skill name from frontmatter
  let skillName = 'converted-skill';
  const yamlMatch = convertedContent.match(/---\r?\n([\s\S]*?name:[\s\S]*?)\r?\n---/);
  if (yamlMatch) {
    const yamlLines = yamlMatch[1].split('\n');
    for (const line of yamlLines) {
      const parts = line.split(':');
      if (parts[0].trim() === 'name') {
        skillName = parts.slice(1).join(':').trim().replace(/['"]/g, '');
        break;
      }
    }
  }

  // 4. Write output file
  const targetDir = path.join(outputDir, skillName);
  const targetFilePath = path.join(targetDir, 'SKILL.md');

  try {
    if (!fs.existsSync(targetDir)) {
      fs.mkdirSync(targetDir, { recursive: true });
    }
    fs.writeFileSync(targetFilePath, convertedContent, 'utf8');
    console.log(`\nSuccess! Converted skill saved to:`);
    console.log(`  Folder: ${targetDir}`);
    console.log(`  File:   ${targetFilePath}`);
  } catch (err) {
    console.error(`Error saving converted skill: ${err.message}`);
    process.exit(1);
  }
}

main();
