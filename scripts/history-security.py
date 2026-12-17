#!/usr/bin/env python3
"""Check reachable text blobs for selected secret patterns; never print matches."""
import re
import subprocess
import sys
patterns = {
    "Slack token": rb"\bxox[baprs]-[A-Za-z0-9-]{20,}\b",
    "Stripe secret": rb"\b(?:sk|rk)_live_[A-Za-z0-9]{16,}\b",
    "npm token": rb"\bnpm_[A-Za-z0-9]{30,}\b",
    "OpenAI secret": rb"\bsk-(?:proj-|svcacct-)?[A-Za-z0-9_-]{32,}\b",
    "Hugging Face token": rb"\bhf_[A-Za-z0-9]{30,}\b",
    "GitLab token": rb"\bglpat-[A-Za-z0-9_-]{20,}\b",
    "GitHub token": rb"\b(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{40,})\b",
    "private key": rb"-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----",
    "AWS access key": rb"\b(?:AKIA|ASIA)[A-Z0-9]{16}\b",
    "Google API key": rb"\bAIza[0-9A-Za-z_-]{35}\b",
}
objects = subprocess.check_output(["git","rev-list","--objects","--all"]).splitlines()
checked = skipped = 0
findings = set()
with subprocess.Popen(["git","cat-file","--batch"],stdin=subprocess.PIPE,stdout=subprocess.PIPE) as proc:
    for line in objects:
        proc.stdin.write(line.split(b" ",1)[0]+b"\n")
        proc.stdin.flush()
        sha, kind, length = proc.stdout.readline().split()
        size = int(length)
        if size > 5_000_000:
            remaining = size
            while remaining:
                chunk = proc.stdout.read(min(remaining,65536))
                if not chunk: raise RuntimeError("Truncated Git object")
                remaining -= len(chunk)
            proc.stdout.read(1)
            if kind == b"blob": skipped += 1
            continue
        data = proc.stdout.read(size)
        proc.stdout.read(1)
        if kind != b"blob": continue
        if b"\x00" in data:
            skipped += 1
            continue
        checked += 1
        for label, pattern in patterns.items():
            if re.search(pattern,data):
                findings.add((sha.decode(),label))
    proc.stdin.close()
    if proc.wait(): raise RuntimeError("Git object scan failed")
for sha,label in sorted(findings):
    print(f"{sha[:12]}: {label} pattern; review privately")
print(f"History: {checked} text blobs checked; {skipped} binary or large blobs skipped; {len(findings)} findings.")
sys.exit(bool(findings))
