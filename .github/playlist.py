"""Print the songs of the My Music playlist (MUSIC_DATA.href in site-data.js) as JSON.

GitHub runs this on a schedule (workflows/playlist.yml), because a web page isn't allowed to read a playlist itself.
It reads Spotify's public player page. If that page ever changes, this fails and the site keeps the last good list.
After an edit many Spotify servers keep giving out the old songs, so it asks a few times and keeps the copy that
matches the song count on the playlist's main page, which is up to date.
"""
import json
import re
import sys
from pathlib import Path
from urllib.request import Request, urlopen

SPOTIFY = "https://open.spotify.com/"


def get(path):
    with urlopen(Request(SPOTIFY + path, headers={"User-Agent": "Mozilla/5.0"}), timeout=30) as page:
        return page.read().decode("utf-8")


def tracks(playlist):
    found = json.loads(re.search(r'<script id="__NEXT_DATA__"[^>]*>(.*?)</script>', get("embed/playlist/" + playlist), re.S)[1])
    # shortcut: this page lists the first 100 songs at most, use Spotify's Web API if the playlist outgrows it
    return found["props"]["pageProps"]["state"]["data"]["entity"]["trackList"]


site_data = (Path(__file__).parent.parent / "site-data.js").read_text("utf-8")
playlist = re.search(r"open\.spotify\.com/playlist/(\w{22})", site_data)[1]
count = int(re.search(r'"music:song_count" content="(\d+)"', get("playlist/" + playlist))[1])
copies = [tracks(playlist) for _ in range(8)]
listed = []
for track in min(copies, key=lambda copy: abs(len(copy) - count)):
    song = re.fullmatch(r"spotify:track:(\w{22})", track["uri"])
    if song and track["isPlayable"]:
        listed.append({"id": song[1], "title": track["title"], "subtitle": track["subtitle"].replace(",\u00a0", " x ")})
for song in listed:
    cover = json.loads(get("oembed?url=" + SPOTIFY + "track/" + song["id"]))["thumbnail_url"]
    # Spotify hands out a random image server each time; this one has them all, so the list only changes with the songs.
    song["poster"] = "https://i.scdn.co/image/" + re.search(r"/image/(\w+)$", cover)[1]
if not listed:
    sys.exit("No songs found, keeping the last list")
sys.stdout.reconfigure(encoding="utf-8")
print(json.dumps(listed, ensure_ascii=False, indent=1))
