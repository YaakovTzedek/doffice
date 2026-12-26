# Connect Claude and Claude Code

Address for every tool: `https://tzedek.me/office-mcp`

There are two parts: connect the office to your account, then start Claude Code in listening mode.

### Part A: connect the office to Claude

[Watch the video: Full video: connecting Claude to the office](https://ogvltiflbdstwdacyboy.supabase.co/storage/v1/object/public/course-media/office-guides/en-1226/claude.mp4)

1. In Claude on the computer, open **Settings**, then **Connectors**.
2. Press **Add custom connector**.
3. Name it `The office` and paste the address `https://tzedek.me/office-mcp`.
4. Press **Connect**, sign in with your AI TV account and approve.

![The tzedek.me approval page for connecting Claude to the office](https://tzedek.me/blog-images/ai-office-whatsapp-guide/en-consent-claude.webp)

Using Claude Code in the terminal, without the app? Add the office with one command:

```bash
claude mcp add --transport http the-office https://tzedek.me/office-mcp
```

Then type `/mcp` inside Claude Code, choose the office and finish signing in in the browser.

### Part B: Claude Code listens on your computer

This is the part that lets it work with your files, write code and build sites while you are out.

**Step 1: Open a new Claude Code chat**

Choose the folder it will work in. Start with a new, empty folder and not with all your documents.

**Step 2: Paste the ready message**

You can also copy it from the office: Connect, then **Turn on** next to Claude.

```text
Listen to my office from this computer, so I can start work from the phone. Use the connector "The office": call office_listen with agent "claude" and do exactly what it says. Work in this folder unless my message names another one. If the office tools are missing, tell me to connect https://tzedek.me/office-mcp first.
```

![The instructions for running Claude Code on the computer, inside the office](https://tzedek.me/blog-images/ai-office-whatsapp-guide/en-computer.webp)

**Step 3: Approve the first time**

Claude Code asks to use the office tools and to run the waiting command. Read and approve. If you choose to always allow these, it won't stop on them while you are out.

**Step 4: Check in the office**

Claude shows as on, and the details say it is listening now.

![The office shows that Claude is listening on the computer now](https://tzedek.me/blog-images/ai-office-whatsapp-guide/en-listening.webp)

**Three things to know:**

- The computer has to be on, online and not asleep.
- Closing the chat stops the listening. That is also how you turn it off.
- One listening round lasts up to 26 hours. Claude then renews it, and if it doesn't, send the same message again.

### Part C, optional: Claude in the cloud when the computer is off

A cloud task answers even when the computer is off, but it has no access to the files on it. It suits writing, summaries and answers.

**Step 1: Open a scheduled task**

Go to [claude.ai/code/routines](https://claude.ai/code/routines), name it and paste the instruction from the office.

![A new scheduled task in Claude named The office with the instruction](https://tzedek.me/blog-images/ai-office-whatsapp-guide/claude-task.webp)

**Step 2: Choose API**

In the Trigger row, instead of Schedule.

![Choosing API in the Trigger menu](https://tzedek.me/blog-images/ai-office-whatsapp-guide/claude-trigger.webp)

**Step 3: Keep only the office**

In Advanced settings remove the other connectors, such as mail and calendar.

![The task connector list with only The office](https://tzedek.me/blog-images/ai-office-whatsapp-guide/claude-connectors.webp)

**Step 4: Create and paste in the office**

Press Create. An address and a key appear. Copy them straight into the fields in the office and turn it on. The key is shown once. Never send it to anyone.
