# HardFault Mock 0.3.1

Practice a 15-minute C interview on a UART ring buffer. ChatGPT asks the questions. You write code in a local browser tab. Clang 22 compiles and runs C11 in the browser by default. You can also choose Godbolt for x86-64 GCC. Use practice code only.

[Get the packaged ZIP with the compiler](https://github.com/KaranBajaj08/hardfault/releases/download/mock-v0.3.1/HardFault-Mock-0.3.1.zip) or [read the setup guide](https://learnhardfault.com/mock-interview/). The automatic GitHub source archive lacks the browser compiler. Maintainers can rebuild the distribution from a clean repository checkout with `python3 scripts/package-mock.py /tmp`.

## Install or upgrade on a Mac

Use Python 3.9 or newer and a ChatGPT desktop account with local plugins. The plugin uses the Python standard library. It needs no API key. Copy any code from your previous room before restarting. A new room starts with the starter code.

1. Extract the ZIP into Downloads. In Terminal, run the commands below. If you put the folder elsewhere, change the first line.

   ```sh
   cd ~/Downloads/HardFault-Mock-0.3.1
   python3 check.py &&
   python3 setup.py
   ```

   The check should print six PASS lines. Setup registers the source under ~/.codex/plugins/hardfault-local-lab. It preserves other catalog entries and prints the locations of any backups. If you have the Codex CLI, run the optional install command printed by setup. Otherwise use Plugins in ChatGPT after restarting. Select the source printed by setup (usually HardFault Lab) and install or update HardFault. If the old editor persists, uninstall and reinstall the plugin from that source.

2. Fully quit ChatGPT with Command-Q and reopen it. Start a new local thread on this Mac. Select HardFault from the @ picker and send this message.

   > @HardFault Start a 15-minute firmware interview. Open the C editor and ask one question at a time. When I say “I ran it”, read my code and the latest result. Ask a follow-up without giving away the solution.

3. In a fresh room, look for Browser · Clang 22 in the compiler menu and click **Run tests** before editing. The starter should fail on byte 1 of 8. Tell ChatGPT **I ran it. What failed?** It should identify the failed push. If your browser did not open, ask for the room link and open it on this Mac. Keep the complete link private.

To try the editor without installing the plugin, run `python3 check.py --preview` from the extracted folder. Press Return in Terminal to close it. That preview has no interviewer.

## Choosing a compiler

**Browser · Clang 22** is selected each time the editor opens. The compiler and headers ship with the plugin. Runs take place inside a new WebAssembly worker with an in-memory filesystem. No native C executable is launched on your Mac. The target is wasm32 with four-byte pointers. A run stops after eight seconds once Clang loads. Standard input is empty. This mode reports compile errors and program output. Warnings from successful builds may be omitted. You still need a running local room for the editor and a connection to ChatGPT for the interview.

**Godbolt · GCC** targets x86-64 Linux. Only use this option for code you can send to a third party. A network failure or HTTP 5xx will switch the editor back to browser Clang and rerun the source. The output and the interviewer report identify the actual compiler. Compiler errors and failing tests do not trigger a switch. Neither target simulates MCU hardware.

## What the buttons do

- **Run tests** adds a test program with its own main function. Keep the provided Ring, push and pop names. The checks cover empty and full buffers, byte order, wraparound and repeated reuse. They cannot prove every implementation correct.
- **Run C** compiles just the editor contents. Supply your own main function. A zero exit means the program returned successfully. Only Run tests checks the exercise.
- **Mark for review** signals that you want feedback. It can wake an active watch. When the editor says On request, tell ChatGPT “check now”. Each watch lasts up to 15 seconds. There is no continuous monitoring between turns.
- **Download C + tests** saves the ring exercise with its test program. Review the file before running it locally. If you trust it and have a C compiler, use `cc -std=c11 ring-test.c -o ring-test && ./ring-test` in a fresh directory. Share offline results in chat yourself.

## What leaves your Mac

The server keeps one room in memory on 127.0.0.1. Edits save locally. When ChatGPT reads the room it receives the current source and any matching run result, including diagnostic messages and printed output. Changing the code clears the prior result. A result creates a new room revision, so the source revision shown beside the compiler can be lower than the room revision.

When Godbolt is selected, either Run button submits code to [Godbolt](https://godbolt.org/). Run tests also sends the bundled checks. A cancelled request may already have reached Godbolt. No source is sent to Godbolt in browser mode. Avoid proprietary code, credentials and personal data.

Keep the local thread open. The room expires after an hour or when the server stops. Download your work before leaving. Ask ChatGPT to finish for a final review and a read-only editor. Discard room closes the local session. Chat and browser history and downloaded files remain. The plugin has no microphone access. Voice support depends on the ChatGPT client and has not been verified.

## Troubleshooting and removal

If the run buttons are missing, check that `codex mcp list` shows the interview server under hardfault/0.3.1, restart ChatGPT and open a fresh local thread. If the compiler is unavailable, check your connection or download the tests. Keep the editor on this Mac and never expose its URL through a public tunnel.

To uninstall, remove HardFault in the app or run `codex plugin remove hardfault@hardfault-lab`. Then run `python3 setup.py --remove` from this folder to remove its catalog entry. Your source directory and backups remain available.

## Verification and dependencies

Live Chrome checks covered a failing starter, compiler diagnostics, standard output, a passing solution, and automatic fallback during a real Godbolt HTTP 500. The MCP client retrieved the matching code and run report. The local self-test verifies the server and compiler assets without submitting code. The full ChatGPT conversation and voice support require a separate desktop test.

The browser compiler bundles the C runtime assets and browser script from @live-codes/clang-wasm 0.3.0. See plugins/hardfault/clang/notices for third-party licenses and notices. No npm installation is required.
