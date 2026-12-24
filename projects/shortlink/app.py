"""Shortlink: a URL shortener API (FastAPI + SQLite).

    uvicorn app:app    then open http://127.0.0.1:8000/docs
"""
import secrets
import sqlite3
import string
from contextlib import closing
from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.responses import RedirectResponse
from pydantic import BaseModel, HttpUrl

ALPHABET = string.ascii_letters + string.digits


class Link(BaseModel):
    url: HttpUrl


def create_app(database: str | Path = Path(__file__).with_name("links.db")) -> FastAPI:
    app = FastAPI(title="Shortlink")

    def query(sql: str, *args) -> list[tuple]:
        with closing(sqlite3.connect(database)) as con, con:
            return con.execute(sql, args).fetchall()

    query("CREATE TABLE IF NOT EXISTS links"
          " (code TEXT PRIMARY KEY, url TEXT NOT NULL, clicks INTEGER NOT NULL DEFAULT 0)")

    @app.post("/links", status_code=201)
    def shorten(link: Link):
        code = "".join(secrets.choice(ALPHABET) for _ in range(7))
        query("INSERT INTO links (code, url) VALUES (?, ?)", code, str(link.url))
        return {"code": code, "url": str(link.url)}

    @app.get("/links/{code}")
    def stats(code: str):
        rows = query("SELECT url, clicks FROM links WHERE code = ?", code)
        if not rows:
            raise HTTPException(404, "unknown code")
        return {"code": code, "url": rows[0][0], "clicks": rows[0][1]}

    @app.get("/{code}")
    def follow(code: str):
        rows = query("UPDATE links SET clicks = clicks + 1 WHERE code = ? RETURNING url", code)
        if not rows:
            raise HTTPException(404, "unknown code")
        return RedirectResponse(rows[0][0], status_code=307)

    return app


app = create_app()
