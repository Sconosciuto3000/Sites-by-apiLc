# Sites by apiLc — API examples

All calls use POST, `Content-Type: application/json`, and the base URL
`https://api.sites.apilc.ch`. Responses below are examples of the contract
expected by this frontend. Confirm the exact response schema with the backend
before production. Examples contain fictional data.

## Checkout — /checkout

Request

```json
{"type":"long_life"}
```

Response

```json
{"url":"https://checkout.stripe.com/example"}
```

The supported types are `base`, `long_life`, `business`, and `enterprise`.
The frontend also accepts `checkout_url` or `checkout` for the URL.
Configure the payment provider to return to
`https://sites.apilc.ch/finish?session_id={CHECKOUT_SESSION_ID}`.
For local testing, configure the return URL to use
`http://localhost:5500/finish?session_id={CHECKOUT_SESSION_ID}` instead.
Italian pages can use `/it/finish` as the return path.

## Payment status — /check

Request

```json
{"session_id":"example_session"}
```

Successful response

```json
{"status":"paid"}
```

Unavailable or unpaid response

```json
{"status":"unpaid"}
```

The frontend also accepts `valid: true`, `paid: true`, or a status of
`ok`, `valid`, or `complete` as a successful result. The backend must
return success only when the payment is complete and the session is usable.

## Submit brief — /create

Request (all fields, with illustrative answers)

```json
{
  "session_id":"example_session",
  "answers":{
    "name":"Alex Example",
    "email":"alex@example.com",
    "company":"Example Studio",
    "role":"Owner",
    "contact":"Email",
    "language":"Both",
    "location":"Switzerland",
    "deadline":"2027-04-01",
    "purpose":"A photography portfolio",
    "kind":"Portfolio",
    "audience":"Local clients",
    "goal":"Request a quote",
    "competitors":"",
    "success":"Contact requests",
    "theme":"Minimal",
    "mode":"Dark",
    "colors":"#18232e",
    "avoid":"Bright red",
    "font":"Sans serif",
    "logo":"Yes",
    "assets":"https://example.com/brand",
    "motion":"Yes",
    "pages":"Home, Gallery, Contact",
    "home":"Large image and a short introduction",
    "copy":"Yes",
    "content":"https://example.com/text",
    "images":"Photography",
    "tone":"Professional",
    "cta":"Get in touch",
    "seo":"Photography portfolio",
    "contactform":"Yes",
    "booking":"No",
    "shop":"No",
    "accounts":"No",
    "search":"No",
    "social":"",
    "integrations":"",
    "domain":"example.com",
    "mobile":"Single column gallery",
    "examples":"",
    "dislike":"Busy layouts",
    "accessibility":"Readable text",
    "legal":"",
    "notes":""
  }
}
```

Successful response

```json
{"status":"ok"}
```

All fields are strings. Select values use English identifiers in both
languages. Optional fields may be empty strings. The frontend redirects to
`/developing?session_id=example_session` after a successful HTTP response.

## Preview — /preview

Request

```json
{"session_id":"example_session"}
```

Waiting response

```json
{"status":"wait"}
```

Ready response

```json
{"status":"ok","url":"https://preview.example.com/project"}
```

## Send message — /chat

Request

```json
{"session_id":"example_session","message":"Could we use a warmer color?"}
```

Successful response

```json
{"status":"ok"}
```

## Receive messages — /get_chat

Request

```json
{"session_id":"example_session"}
```

Response

```json
{"messages":[{"message":"The first preview is ready."}]}
```

A bare array of strings or message objects, or a `chat` array, is also
accepted. An empty array indicates no new messages. The frontend polls while
the page is visible and stores received messages in browser local storage.
Because reading removes messages on the backend, the backend should ideally
support durable history or acknowledgements. Browser storage can be cleared,
and another device will not have the local history.

For all endpoints, return a non-2xx HTTP status on failure. Browser requests
from localhost and the production origin need to be supported by the API.
