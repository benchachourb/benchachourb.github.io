# كشّاف · Kashaf

A search engine for Arabic and Latin text, written from scratch in Python with no dependencies.

- Arabic spelling: ignores vowel marks and treats أ إ آ ا, ة ه and ى ي as the same letters.
- Light stemming, so «الجسور» finds «جسور».
- BM25 ranking and highlighted extracts.

```bash
python kashaf.py index docs
python kashaf.py search "مدينة الجسور"
python -m pytest
```

Limit: light stemming handles common prefixes and suffixes, not broken plurals: «مدن» does not find «مدينة».
