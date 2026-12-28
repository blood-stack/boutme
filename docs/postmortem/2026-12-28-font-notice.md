# Font notice whitespace

The first staged whitespace gate stopped with exit 2 on line 21 of web/fonts/OFL.txt. The upstream license contained a trailing space. The portfolio, downloads and runtime were unaffected. Review the notice, remove the single extra space and compare the wording with the original before delivery.

The search for `trailing whitespace vendor license git diff --check` found local-authored-markdown-whitespace. Its whitespace check applies here. The notice is plain text. No line ending or font binary conversion is needed.

Resolved. Removed the single space after the comma. The original and staged notice have identical wording. The comparison ignoring trailing whitespace and `git diff --cached --check` both exited 0. Keep upstream simulation bytes and fonts unchanged.
