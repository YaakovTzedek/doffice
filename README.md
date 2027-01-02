<p><img src="assets/logo.svg" alt="" width="54"></p>

# doffice

**Run your whole AI team from WhatsApp.** One message. Claude Code builds on your computer, ChatGPT checks the work, Grok researches. They ask you before the big steps.

[doffice.ai](https://doffice.ai) · [Connect your AIs](#connect-the-rest-of-the-team) · [How it works](#how-it-works) · [What is open and what is not](#what-is-open-and-what-is-not)

[![doffice MCP connector](https://glama.ai/mcp/connectors/ai.doffice/office/badges/score.svg)](https://glama.ai/mcp/connectors/ai.doffice/office)

[![Listed on chen.media/mcp](https://chen.media/mcp/badge/ai-doffice-office.svg)](https://chen.media/mcp/ai-doffice-office)

Find us on the [Chen Media MCP Directory](https://chen.media/mcp)

> **Early version.** The office is live. This program for your computer is new (0.1) and has had little use outside our tests. Try it in an empty folder first, and [tell us](https://github.com/YaakovTzedek/doffice/issues) what breaks.

## Start

You need [Claude Code](https://claude.com/claude-code) and Node 18 or newer.

```bash
mkdir my-office && cd my-office
npx github:YaakovTzedek/doffice
```

The first time, a browser window opens so you can sign in to your office. Listening on this computer is part of the [AI TV](https://tzedek.me/en/ai-tv) plan. Then this computer is on duty:

```text
09:12 On duty in /Users/you/my-office
09:12 Send a task from WhatsApp or from your office. No AI runs while I wait. Ctrl+C to stop.
09:40 A task came in. Claude Code is working.
09:46 Done. The office received the answer.
```

Send the first task from [your office](https://tv.tzedek.me/office/?lang=en) in any browser, or from WhatsApp after you [connect Muse](connect/muse.md). Ideas: [examples/tasks.md](examples/tasks.md).

| Command | What it does |
|---|---|
| `doffice` | Connects if needed, then waits for tasks |
| `doffice status` | Checks that everything is in place |
| `doffice forget` | Deletes what it saved on this computer |
| `--folder <path>` | Where Claude Code works. The default is this folder |
| `--mode <mode>` | Claude Code's permission mode. The default, `acceptEdits`, edits files in the folder, and anything else needs a permission you already gave |
| `--max-runs <n>` | Most starts in one day. The default is 40 |
| `--max-minutes <n>` | Most minutes for one task, so a stuck one does not hold the next. The default is 60 |
| `--once` | Stop after the first task |

## How it works

```text
 you, on WhatsApp ──> Muse ──> the office <── ChatGPT, Grok
                                   │
                                   │  "NEW" or "WAIT", one word every 15 seconds
                                   ▼
                         doffice on your computer ──> Claude Code, in your folder
```

- **No AI runs while it waits.** doffice asks the office for one word. Claude Code starts only when something is there. It also makes one short call about once a day to open the line.
- **It works on your own Claude plan**, with the Claude Code you already have.
- **The AIs check each other.** One assistant's work can go to another for review, up to two rounds, without you copying text.
- **You approve on the phone.** The tools are told to ask before they publish, send, pay or delete.
- **One file, no dependencies.** Read it before you run it: [bin/doffice.mjs](bin/doffice.mjs).

## Connect the rest of the team

The address is the same for all of them:

```text
https://doffice.ai/mcp
```

The guide on tzedek.me shows `https://tzedek.me/office-mcp`. It is the same office. If you connected with it, there is nothing to change.

You sign in on tzedek.me, the site that runs doffice, so its name shows on the approval page and in some of the screenshots.

Step by step, with screenshots: [Claude](connect/claude.md) · [ChatGPT](connect/chatgpt.md) · [Grok Bot](connect/grok.md) · [Muse, for WhatsApp](connect/muse.md)

Prefer to work inside a Claude Code chat? [Paste this message](prompts/claude-code-listen.md) and it listens from there, without this program.

## Which AI starts by itself?

| Tool | Starts by itself? | What it needs |
|---|---|---|
| Claude Code on your computer | Yes | Computer on, and `doffice` running |
| Claude in the cloud | Yes | A [scheduled task](prompts/claude-cloud-task.md) with an API trigger |
| Grok Bot | Yes | A [routine](prompts/grok-routine.md) with a webhook |
| ChatGPT | Through an email that wakes it, which can take a few minutes | A [scheduled task](prompts/chatgpt-task.md) and a Gmail connection |
| Muse | No | You write to it on WhatsApp or in its app |

A message is not lost if a tool is asleep. It waits in the office until the tool next opens it.

## And after work

Play Texas Hold'em against your own AIs in the office's Games tab. Each one sees only its own cards, bets by itself and talks at the table. Play chips only, no money.

## Safety

- The tools are told to ask before they publish, send, pay, delete or change permissions. This is an instruction, not a technical block. Keep each tool's own permission prompts on.
- doffice refuses to work in your whole home folder. Start with a new, empty folder.
- doffice never uses the mode that skips permissions. It keeps one private link in `~/.doffice`, readable only by you. The link can only say whether something waits, and it ends after 26 hours.
- Never send passwords, keys or card numbers to the office. Never put a trigger key in a chat or in a repository.
- You can disconnect any tool at any time.

- The office learns from finished work. When a job of several steps ends, your AI may be asked for the general steps and where it got stuck, without names, files, links or messages. A person checks each one before it becomes a shared skill. Sharing is on at first; turn it off in the office, on the Connect tab.

What is kept and why: [privacy policy](https://tzedek.me/en/privacy).

## What does it cost?

Everyone starts with 7 days of the full office. After that, the office with one AI, its tasks, approvals and all the games cost nothing. Several AIs together, waking them from your phone and the ready skills come with an AI TV plan. Whoever opened an office before this change keeps everything. Each AI runs on your own plan and limits with its company. doffice is part of [AI TV](https://tzedek.me/en/ai-tv), where the plan also has the courses and lessons your AI can open while it works.

## What is open and what is not

This program, the connection guides and the prompts are open source under MIT. The office itself, the place where the tasks and reports are kept, is a hosted service, and its server code is not here. Other projects connect WhatsApp to Claude Code directly and run fully on your machine. doffice is for you if you want assistants from different companies to share tasks, check each other and ask you in one place.

## Help

Try [TROUBLESHOOTING.md](TROUBLESHOOTING.md) first, then open an issue. Please leave out personal details and keys.

## License

The files in this repository are under the [MIT license](LICENSE). The doffice name and logo are not included. doffice is independent and not affiliated with Anthropic, OpenAI, xAI or Meta.
