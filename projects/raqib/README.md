# رقيب · Raqib

Checks that websites are up, answer in time and contain the expected text. It keeps the history in SQLite, warns
when a certificate is about to expire, and writes an HTML report. Python 3.11+, no dependencies.

```bash
python raqib.py sites.toml
python raqib.py sites.toml --every 300
python -m pytest
```

The program ends with code 1 if a site is down, so a scheduler can react. Uptime covers the last 1,000 checks.
