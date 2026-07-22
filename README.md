# Antigravity Skill Selection

An agent skill that allows **Google Antigravity** agents to search, download, and adapt skills from the open-source agent skills ecosystem (including Vercel / Claude Code skills), translating them to work natively in the Antigravity ecosystem.

## How it Works

When this skill is loaded, your Antigravity agent gains the ability to:
1. **Search** for skills across the web (e.g., [skills.sh](https://skills.sh/)) or using the `npx skills find` command.
2. **Retrieve** the raw instructions (`SKILL.md`) of open-source skills.
3. **Convert** Claude Code toolsets and references to match Antigravity's API and environment using a zero-dependency translation script (`scripts/convert.js`).
4. **Install** the adapted skill into your workspace (`.agents/skills/`) or global configurations (`~/.gemini/config/skills/`).

---

## Installation in Antigravity

### Workspace Installation (Recommended)
To make this skill available only inside a specific project, copy this directory to the project's `.agents/skills/` folder:

```bash
# From your project root, clone or copy the skill:
mkdir -p .agents/skills
cp -r /path/to/Antigravity-skill-selection .agents/skills/antigravity-skill-selection
```

### Global Installation
To make this skill available across all your projects:

```bash
# Copy the folder to the global Antigravity config directory
mkdir -p ~/.gemini/config/skills
cp -r /path/to/Antigravity-skill-selection ~/.gemini/config/skills/antigravity-skill-selection
```

---

## How to Convert Claude Code Skills Manually

You can also run the translator CLI script manually using Node.js:

```bash
node scripts/convert.js <url_or_path_to_claude_skill> [output_directory]
```

### Examples

**Convert from a remote GitHub raw URL:**
```bash
node scripts/convert.js https://raw.githubusercontent.com/vercel-labs/skills/main/skills/find-skills/SKILL.md .agents/skills
```

**Convert from a local directory:**
```bash
node scripts/convert.js /path/to/claude-skill-folder/ .agents/skills
```

### Tool Mappings Performed

The converter translates the following API/tool calls:

| Claude Code Tool | Antigravity Tool |
| :--- | :--- |
| `executeCommand` | `run_command` |
| `viewFile` | `view_file` |
| `editFile` | `replace_file_content` |
| `grep` | `grep_search` |
| `glob` | `list_dir` |
| `searchWeb` | `search_web` |
| `fetchUrl` | `read_url_content` |

Additionally, it replaces all text occurrences of "Claude Code" and "Claude" with "Antigravity".

---

## Uploading to GitHub

To upload this skill to GitHub, run the following commands in this directory:

```bash
git init
git add .
git commit -m "Initial commit of Antigravity Skill Selection"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
git push -u origin main
```
