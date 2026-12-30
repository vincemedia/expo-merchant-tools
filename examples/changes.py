"""Mirror one location's notification feed into a private, local SQLite inbox."""
import json
import os
import sqlite3
import urllib.parse
import urllib.request


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None


def mirror(origin, token, filename):
    url = urllib.parse.urlsplit(origin)
    if (url.scheme != 'https' or not url.hostname or url.username is not None
            or url.path not in ('', '/') or url.query or url.fragment or len(token) < 32):
        raise ValueError('Provide a shop HTTPS origin and a scoped events credential')
    os.umask(0o077)
    opener = urllib.request.build_opener(NoRedirect())
    with sqlite3.connect(filename) as db:
        db.execute('CREATE TABLE IF NOT EXISTS inbox (position INTEGER PRIMARY KEY, message TEXT NOT NULL)')
        db.execute('CREATE TABLE IF NOT EXISTS shop (origin TEXT PRIMARY KEY)')
        if db.execute('SELECT origin FROM shop').fetchall() not in ([], [(origin,)]):
            raise ValueError('Use a new private inbox for each shop and grant')
        db.execute('INSERT OR IGNORE INTO shop VALUES (?)', (origin,))
        db.commit()
        for _ in range(100):
            after = db.execute('SELECT coalesce(max(position),0) FROM inbox').fetchone()[0]
            request = urllib.request.Request(origin.rstrip('/') + '/api/v1/changes?after=' + str(after),
                                             headers={'Authorization': 'Bearer ' + token})
            with opener.open(request, timeout=15) as result:
                page = json.loads(result.read(256 * 1024))
            for change in page['changes']:
                if change['version'] != 1 or int(change['position']) <= after:
                    raise ValueError('Unexpected notification format')
                db.execute('INSERT OR IGNORE INTO inbox VALUES (?,?)',
                           (int(change['position']), json.dumps(change)))
            db.commit()
            if not page['more']:
                return


if __name__ == '__main__':
    mirror(os.environ['SHOP_ORIGIN'], os.environ['EVENTS_TOKEN'], os.environ['INBOX_PATH'])
