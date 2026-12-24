#!/usr/bin/env python3
"""Fail on selected high-risk source patterns; not a complete vulnerability scan."""
import re, pathlib, subprocess, sys
root = pathlib.Path(__file__).resolve().parents[1]
patterns = {
    "Slack token": r"\bxox[baprs]-[A-Za-z0-9-]{20,}\b",
    "Stripe secret": r"\b(?:sk|rk)_live_[A-Za-z0-9]{16,}\b",
    "npm token": r"\bnpm_[A-Za-z0-9]{30,}\b",
    "OpenAI secret": r"\bsk-(?:proj-|svcacct-)?[A-Za-z0-9_-]{32,}\b",
    "Hugging Face token": r"\bhf_[A-Za-z0-9]{30,}\b",
    "GitLab token": r"\bglpat-[A-Za-z0-9_-]{20,}\b",
    "GitHub token": r"\b(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{40,})\b",
    "private key": r"-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----",
    "AWS access key": r"\b(?:AKIA|ASIA)[A-Z0-9]{16}\b",
    "Google API key": r"\bAIza[0-9A-Za-z_-]{35}\b",
}
dangerous = {
    "unsafe DOM sink": r"\b(?:innerHTML|outerHTML)\s*=|insertAdjacentHTML\s*\(|document\.write\s*\(",
    "dynamic execution": r"\b(?:eval|Function)\s*\(",
}
fail = False
# Scan the entire tracked tree, not just HTML and JavaScript. Splitting the
# scheme and host avoids introducing the very insecure URL this check rejects.
insecure = b"http://" + b"balamuraleekrishna.in"
tracked = subprocess.check_output(["git", "ls-files", "-z"], cwd=root).split(b"\0")
for name in filter(None, tracked):
    path = root / name.decode("utf-8")
    if path.is_file() and insecure in path.read_bytes().lower():
        print(f"{path.relative_to(root)}: insecure same-origin URL")
        fail = True
for path in [*root.glob("*.html"), *root.glob("ml/*.html"), *root.glob("*.js"), *root.glob("assets/*.svg")]:
    text = path.read_text(encoding="utf-8")
    for label, pattern in {**patterns, **(dangerous if path.suffix == ".js" else {})}.items():
        if re.search(pattern, text):
            print(f"{path.name}: {label} detected; inspect privately")
            fail = True
    if path.suffix == ".html" and not path.name.startswith("google"):
        if not re.search(r"Content-Security-Policy", text, re.I):
            print(f"{path.name}: missing meta CSP")
            fail = True
        if re.search(r'(?:src|href)\s*=\s*["\x27]javascript:', text, re.I):
            print(f"{path.name}: unsafe URL scheme")
            fail = True
sys.exit(int(fail))
