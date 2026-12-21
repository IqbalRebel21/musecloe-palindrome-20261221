// First to Pass: Longest Palindromic Substring
//
// For each input line, write the length of its longest palindromic
// substring (a run of consecutive characters, compared exactly as
// written: letter case, spaces and punctuation all count).
//
// Grader contract (from the competition kit): the test's lines are in
// /input/<id>.in (the only file in /input) and answers go to
// /output/<id>.out with the same <id>. Standard input is closed there.
// When /input holds no file (local runs), the program falls back to
// reading standard input and writing standard output, as the original
// brief describes.
//
// Input shape pinned by the kit: printable ASCII (codes 32-126), every
// line ends with LF including the last, at most 5,000 characters a
// line, 1 to 20,000 lines, at most 1,000,000 bytes. An empty line is a
// line whose answer is 0; nothing after the last LF is a line. Because
// every character is one ASCII byte, the algorithm works directly on
// the raw bytes: byte, code unit and code point coincide, so there is
// no decoding step that could fold, trim or drop anything.
//
// Algorithm: Manacher's algorithm, O(n) time and O(n) space per line.
// Two radius arrays are computed over the line's bytes:
//   d1[i] = number of odd-length palindromes centred at i, so the
//           longest spans [i-d1[i]+1, i+d1[i]-1], length 2*d1[i]-1.
//   d2[i] = number of even-length palindromes centred between i-1 and
//           i, so the longest spans [i-d2[i], i+d2[i]-1], length
//           2*d2[i].
// Each centre reuses the mirror radius inside the rightmost-reaching
// palindrome found so far, which is what makes the total expansion
// work linear even on a line of 5,000 equal characters (where naive
// centre expansion is quadratic and substring checking is cubic).

import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

/**
 * Length of the longest palindromic substring of buf[start..end).
 * `radii` is scratch space of at least (end - start) entries, reused
 * for both passes so a many-line test allocates it only once.
 */
function longestPalindrome(buf: Buffer, start: number, end: number, radii: Int32Array): number {
  const n = end - start;
  if (n <= 1) return n; // empty line -> 0, single character -> 1

  let best = 1;

  // Odd-length palindromes, centre at each position.
  let left = 0;
  let right = -1; // rightmost palindrome so far spans [left, right]
  for (let i = 0; i < n; i++) {
    let k = i > right ? 1 : Math.min(radii[left + right - i], right - i + 1);
    while (
      i - k >= 0 &&
      i + k < n &&
      buf[start + i - k] === buf[start + i + k]
    ) {
      k++;
    }
    radii[i] = k;
    if (2 * k - 1 > best) {
      best = 2 * k - 1;
      if (best === n) return n; // whole line is a palindrome
    }
    if (i + k - 1 > right) {
      left = i - k + 1;
      right = i + k - 1;
    }
  }

  // Even-length palindromes, centre between i-1 and i.
  left = 0;
  right = -1;
  for (let i = 0; i < n; i++) {
    let k = i > right ? 0 : Math.min(radii[left + right - i + 1], right - i + 1);
    while (
      i - k - 1 >= 0 &&
      i + k < n &&
      buf[start + i - k - 1] === buf[start + i + k]
    ) {
      k++;
    }
    radii[i] = k;
    if (2 * k > best) {
      best = 2 * k;
      if (best === n) return n;
    }
    if (i + k - 1 > right) {
      left = i - k;
      right = i + k - 1;
    }
  }

  return best;
}

/**
 * Answer every line in `data`, one decimal length per line, in order.
 *
 * Line splitting follows the kit exactly: each LF ends a line, the
 * last line ends with LF too, and the empty piece after that final LF
 * is not a line (answering it would add one answer too many). Empty
 * lines inside the file are real lines and get their 0. Defensively,
 * a final line without its LF is still answered, and a CR before an
 * LF is treated as part of a CRLF ending rather than a character
 * (the kit guarantees no CR occurs, so this never fires on graded
 * input; it only keeps local CRLF files sane). An empty file holds
 * no lines and yields empty output.
 */
function solve(data: Buffer): string {
  if (data.length === 0) return "";

  // One scratch array sized for the longest possible line, grown if a
  // longer line ever shows up (graded lines cap at 5,000).
  let radii = new Int32Array(8192);
  const answers: string[] = [];

  let lineStart = 0;
  for (let i = 0; i <= data.length; i++) {
    const atEnd = i === data.length;
    if (!atEnd && data[i] !== 0x0a) continue; // scan to the next LF
    if (atEnd && lineStart === data.length) break; // piece after final LF: not a line

    let lineEnd = i;
    if (lineEnd > lineStart && data[lineEnd - 1] === 0x0d) lineEnd--; // CRLF
    const n = lineEnd - lineStart;
    if (n > radii.length) radii = new Int32Array(n);
    answers.push(String(longestPalindrome(data, lineStart, lineEnd, radii)));
    lineStart = i + 1;
  }

  return answers.join("\n") + "\n";
}

function main(): void {
  // Grader mode: the single file in /input/<id>.in, answer to
  // /output/<id>.out. The kit guarantees exactly one such file.
  if (existsSync("/input")) {
    const inputs = readdirSync("/input").filter((name) => name.endsWith(".in")).sort();
    if (inputs.length > 0) {
      const name = inputs[0];
      const data = readFileSync(join("/input", name));
      mkdirSync("/output", { recursive: true });
      writeFileSync(join("/output", name.slice(0, -".in".length) + ".out"), solve(data));
      return;
    }
  }

  // Local mode (the brief's stdin/stdout shape): read all of stdin.
  // fd 0 read via readFileSync blocks until EOF, which is what a
  // piped or redirected stdin provides.
  const data = readFileSync(0);
  process.stdout.write(solve(data));
}

main();
