# Sites by apiLc

A bilingual, responsive website for ordering custom websites. English is at
`/` and Italian at `/it`. The order table is at `/orders` or `/it/orders`.

## Run locally

With Python 3 installed, run the following from this folder.

```powershell
python server.py
```

Open [http://localhost:5500](http://localhost:5500). The server serves the
same application for the named page routes. Stop it with Ctrl+C.

## Integration

The frontend calls the live API at `https://api.sites.apilc.ch`. See
[API examples](API-EXAMPLES.md) for payloads and expected responses.
Configure the API and checkout return URL before trying a real payment.
The frontend does not simulate successful payments.

The brief contains six sections. Chat history is saved locally in the browser
and is specific to the session. Clearing browser data removes that copy.
The legal pages are initial drafts and should be completed with the operator's
details, applicable retention periods, and service terms before publication.
