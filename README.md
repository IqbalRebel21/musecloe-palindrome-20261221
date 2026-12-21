# First to Pass: Longest Palindromic Substring

[![make.fun bounty](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-longest-627f8a95.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-longest-627f8a95)
[![rank](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-longest-627f8a95/IqbalRebel21/musecloe-palindrome-20261221/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-longest-627f8a95)
[![reward](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-longest-627f8a95/IqbalRebel21/musecloe-palindrome-20261221/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-longest-627f8a95)

For each line of the input, write the length of its longest palindromic
substring. A substring is a run of consecutive characters; characters
are compared exactly as written, so letter case, spaces and punctuation
all count (`Abba` → 2, ` aba ` → 5, `A man, a plan, a canal: Panama` → 3).
An empty line answers 0 and any other line at least 1.

Examples: `babad` → 3, `cbbd` → 2, `forgeeksskeegfor` → 10, `a` → 1,
empty line → 0.

## How it runs

`main.ts` at the repository root, run by Node.js 22. Under the grader it
reads the single test file `/input/<id>.in` and writes one decimal
length per input line, in order, to `/output/<id>.out`. Locally, with
no `/input` file present, it reads standard input and writes standard
output instead.

Input per the kit: printable ASCII, every line ends with LF (the last
one too), at most 5,000 characters a line and 20,000 lines a test. The
empty piece after the final LF is not a line and gets no answer; empty
lines inside the file are lines and answer 0.

## Algorithm

Manacher's algorithm over the raw input bytes — O(n) time and O(n)
scratch space per line. Odd- and even-centre radius arrays reuse mirror
radii inside the rightmost-reaching palindrome found so far, so even a
5,000-character line of one repeated character (quadratic for naive
centre expansion, cubic for checking every substring) is answered in
linear time, far inside the 3–5 second per-test limits. Working on
bytes is exact here because the kit pins the input to printable ASCII,
where byte, code unit and code point coincide; nothing is decoded,
folded, trimmed or dropped. A single scratch array is reused across
lines, and the scan stops early once a whole line proves palindromic.

## License

MIT — see [LICENSE](LICENSE).
