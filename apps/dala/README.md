# الدالة · Dala

A waiting list run by the people who wait, not by the office. Open it: https://benchachourb.github.io/apps/dala/

**The problem.** Outside consulates, prefectures and hospitals, people who arrive at night often keep their own paper list
and call the names until the doors open. Whoever holds the paper can add a friend at the top, and nobody can prove it.

**The idea.** One phone keeps the list. Each person gets a number and a seal, by QR code or written on paper.

- The list is an append-only record. Each step has a SHA-256 hash that covers every step before it.
- The seal is the first 40 bits of the hash at your own registration. Your phone keeps the whole hash.
- Anyone can open the list from the keeper's phone. If a name was inserted, removed, renamed or moved before you, your
  phone says so. If it already had a copy, it shows the first line that differs.
- Roll calls, absences, people going in and changes of keeper are recorded in the same way.
- There is no server and no account. The data travels in the part of the link after `#`, which browsers do not send.
  After the first visit the app works offline.

**What it cannot do**

- The office does not have to follow the list.
- It cannot tell whether a name added before you arrived is a real person. The roll call is there for that.
- Phones do not update each other. You check by opening the latest copy.
- The keeper can show different lists to two people who registered at different times until one of them checks again.
- The link to the list contains the names, so use first names and share it only with the people waiting.

`qrcode.js` is [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) by Kazuhiko Arase (MIT). Tests: `npm test`.
