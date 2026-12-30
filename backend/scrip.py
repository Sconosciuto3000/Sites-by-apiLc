from pydantic import BaseModel
from fastapi import FastAPI, Request, HTTPException, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, PlainTextResponse
from dotenv import load_dotenv
import smtplib
from email.message import EmailMessage
from email.utils import formataddr, formatdate, make_msgid
import os
import json
import stripe
from datetime import datetime, timedelta

load_dotenv()

app = FastAPI(docs_url=None,redoc_url=None, openapi_url=None)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

stripe.api_key = os.getenv("STRIPE_API_KEY")
WEBHOOK_KEY = os.getenv("WEBHOOK_KEY")

SMTP_SERVER = os.getenv("SMTP_SERVER")
SMTP_PORT = 587
EMAIL_USER = os.getenv("EMAIL_USER")
EMAIL_PASSWORD = os.getenv("EMAIL_PASSWORD")
EMAIL_PRIVATA = os.getenv("EMAIL_PRIVATA")

try:
    with open("ordini.json", "r") as f:
        ordini = json.load(f)
except:
    ordini = {}

try:
    with open("ordini.txt", "r") as f:
        ordini_txt = f.read()
except:
    ordini_txt = ""

def salva():
    with open("ordini.json", "w") as f:
        json.dump(ordini, f)

class FormaCheckout(BaseModel):
    type: str

@app.post("/checkout")
async def checkout(dati: FormaCheckout):
    if dati.type == "base":
        prezzo = 20 * 100
    elif dati.type == "long_life":
        prezzo = 100 * 100
    elif dati.type == "business":
        prezzo = 200 * 100
    elif dati.type == "enterprise":
        prezzo = 1000 * 100
    else:
        raise HTTPException(400)
    
    session = stripe.checkout.Session.create(
        line_items=[{
            "price_data": {
                "currency": "chf",
                "product_data": {
                    "name": "Sites by apiLc",
                },
                "unit_amount": prezzo,
            },
            "quantity": 1,
        }],
        mode="payment",
        metadata = {
            "type": dati.type
        },
        success_url="https://sites.apilc.ch/finish?session_id={CHECKOUT_SESSION_ID}",
        cancel_url="https://sites.apilc.ch/",
        allow_promotion_codes=True
    )

    return {"url": session.url}

class FormaCheck(BaseModel):
    session_id: str

@app.post("/check")
async def check(dati: FormaCheck):
    try:
        session = stripe.checkout.Session.retrieve(dati.session_id)
        if session.payment_status == "paid":
            return {"status": "paid"}
        else:
            return {"status": "unpaid"}
    except:
        return {"status": "unpaid"}
    

class FormaCreate(BaseModel):
    session_id: str
    answers: dict

@app.post("/create")
async def create(dati: FormaCreate):
    try:
        session = stripe.checkout.Session.retrieve(dati.session_id)
        if session.payment_status == "unpaid":
            raise HTTPException(404)
    except:
        raise HTTPException(400)
    sessione = session
    abbonamento = session.metadata["type"]
    nome = dati.answers.get("name", "Sconosciuto")
    email = dati.answers.get("email", "N/A")
    compagnia = dati.answers.get("company", "N/A")
    ruolo = dati.answers.get("role", "N/A")
    contatto = dati.answers.get("contact", "N/A")
    lingue = dati.answers.get("language", "Inglese (N/A)")
    posizione = dati.answers.get("location", "N/A")
    fine = dati.answers.get("deadline", "N/A")
    motivo = dati.answers.get("purpose", "N/A")
    tipo = dati.answers.get("kind", "N/A")
    clienti = dati.answers.get("audience", "N/A")
    obbiettivo = dati.answers.get("goal", "N/A")
    competitori = dati.answers.get("competitors", "N/A")
    successo = dati.answers.get("success", "N/A")
    tema = dati.answers.get("theme", "N/A")
    modalita = dati.answers.get("mode", "N/A")
    colori = dati.answers.get("colors", "N/A")
    evita = dati.answers.get("avoid", "N/A")
    font = dati.answers.get("font", "N/A")
    logo = dati.answers.get("logo", "N/A")
    assets = dati.answers.get("assets", "N/A")
    movimento = dati.answers.get("motion", "N/A")
    pagine = dati.answers.get("pages", "N/A")
    home = dati.answers.get("home", "N/A")
    testo_pronto = dati.answers.get("copy", "N/A")
    testi = dati.answers.get("content", "N/A")
    tipo_immagini = dati.answers.get("images", "N/A")
    tono = dati.answers.get("tone", "N/A")
    pulsante_principale = dati.answers.get("cta", "N/A")
    seo = dati.answers.get("seo", "N/A")
    modulo_di_contatto = dati.answers.get("contactform", "N/A")
    prenotazioni_online = dati.answers.get("booking", "N/A")
    negozio_online = dati.answers.get("shop", "N/A")
    account = dati.answers.get("accounts", "N/A")
    barra_ricerca = dati.answers.get("search", "N/A")
    social = dati.answers.get("social", "N/A")
    servizi_esterni = dati.answers.get("integrations", "N/A")
    dominio = dati.answers.get("domain", "N/A")
    layout_mobile = dati.answers.get("mobile", "N/A")
    siti_esempio = dati.answers.get("examples", "N/A")
    cosa_evitare = dati.answers.get("dislike", "N/A")
    accessibilita = dati.answers.get("accessibility", "N/A")
    legali = dati.answers.get("legal", "N/A")
    note = dati.answers.get("notes", "N/A")

    testo = f"""
            --- Ordine ---

            [Cliente e Contatti]
            Abbonamento: {abbonamento}
            Sessione: {dati.session_id}
            Nome: {nome}
            E-Mail: {email}
            Compagnia: {compagnia}
            Ruolo: {ruolo}
            Contatto preferito: {contatto}
            Lingue: {lingue}
            Luogo: {posizione}
            Data di fine: {fine}

            [Progetto e Strategia]
            Scopo: {motivo}
            Tipo: {tipo}
            Tipo di clienti: {clienti}
            Obiettivo: {obbiettivo}
            Metrica di successo: {successo}
            Competitor: {competitori}

            [Design e Stile]
            Tema: {tema}
            Modalità: {modalita}
            Colori: {colori}
            Colori/elementi da evitare: {evita}
            Font: {font}
            Logo: {logo}
            Assets: {assets}
            Animazioni/Movimento: {movimento}
            Siti di esempio: {siti_esempio}
            Cosa evitare (layout): {cosa_evitare}

            [Struttura e Contenuti]
            Pagine: {pagine}
            Home: {home}
            Testo già pronto: {testo_pronto}
            Link ai testi: {testi}
            Tipo di immagini: {tipo_immagini}
            Tono di voce: {tono}
            Pulsante principale (CTA): {pulsante_principale}
            SEO: {seo}

            [Funzionalità e Tecnica]
            Modulo di contatto: {modulo_di_contatto}
            Prenotazioni online: {prenotazioni_online}
            Negozio online: {negozio_online}
            Account utenti: {account}
            Barra di ricerca: {barra_ricerca}
            Social: {social}
            Servizi esterni: {servizi_esterni}
            Dominio: {dominio}
            Layout mobile: {layout_mobile}
            Accessibilità: {accessibilita}
            Note legali: {legali}

            [Altro]
            Note aggiuntive: {note}
    """

    with open("ordini.txt", "a") as f:
        f.write(testo)

    if abbonamento == "base":
        expire_date = datetime.now().toisoformat()
    elif abbonamento == "long_life":
        expire_date = (datetime.now() + timedelta(days=180)).toisoformat()
    elif abbonamento == "business":
        expire_date = (datetime.now() + timedelta(days=180)).toisoformat()
    elif abbonamento == "enterprise":
        expire_date = (datetime.now() + timedelta(days=365)).toisoformat()
    ordini[dati.session_id] = {"status": "active", "expire_date": expire_date, "maintenance": "active", "hosting": "active"}
    salva()
    
    msg = EmailMessage()
    msg["Subject"] = f"Ordine Sites"
    msg["From"] = formataddr(("Sites by apiLc Bot", EMAIL_USER))
    msg["To"] = EMAIL_PRIVATA
    msg["Date"] = formatdate(localtime=True)
    msg["Message-ID"] = make_msgid(domain="apilc.ch")
    msg["Reply-To"] = EMAIL_USER
    msg["Importance"] = "normal"
    msg.set_content(testo+f"\nScadenza: {expire_date}")

    with smtplib.SMTP(SMTP_SERVER, SMTP_PORT) as server:
        server.starttls()
        server.login(EMAIL_USER, EMAIL_PASSWORD)
        server.send_message(msg)

    return {"status": "ok"}

class FormaAnteprima(BaseModel):
    session_id: str

@app.post("/preview")
async def preview(dati: FormaAnteprima):
    try:
        session = stripe.checkout.Session.retrieve(dati.session_id)
        if session.payment_status == "unpaid":
            raise HTTPException(404)
    except:
        raise HTTPException(400)
    if dati.session_id in ordini.keys():
        return {"status": "ok", "url": ordini[dati.session_id]["url"]}
    else:
        return {"status": "wait"}

class FormaChat(BaseModel):
    session_id: str
    message: str

@app.post("/chat")
async def chat(dati: FormaChat):
    msg_text = f"ID: {dati.session_id}\n\nMessaggio: '{dati.message}'"
    msg = EmailMessage()
    msg["Subject"] = f"Messaggio Cliente Sites"
    msg["From"] = formataddr(("Sites by apiLc", EMAIL_USER))
    msg["To"] = EMAIL_PRIVATA
    msg["Date"] = formatdate(localtime=True)
    msg["Message-ID"] = make_msgid(domain="apilc.ch")
    msg["Reply-To"] = EMAIL_USER
    msg["Importance"] = "normal"
    msg.set_content(msg_text)

    with smtplib.SMTP(SMTP_SERVER, SMTP_PORT) as server:
        server.starttls()
        server.login(EMAIL_USER, EMAIL_PASSWORD)
        server.send_message(msg)

    return {"status": "ok"}

class FormaRichiestaMessaggi(BaseModel):
    session_id: str

@app.post("/get_chat")
async def get_chat(dati: FormaRichiestaMessaggi):
    if dati.session_id in ordini.keys():
        if "messaggi" in ordini[dati.session_id].keys():
            messaggi = ordini[dati.session_id]["messaggi"]
            ordini[dati.session_id]["messaggi"] = []
            salva()
            return {"messages": messaggi}
        else:
            return {"messages": []}
    else:
        return {"messages": []}

@app.post("/abo")
async def abo(dati: FormaAnteprima):
    if dati.session_id in ordini.keys():
        if (datetime.fromisoformat(ordini[dati.session_id]["expire_date"]) - datetime.now()) < 0:
            return {"account": "expired"}
        else:
            return {"account": "active"}

    else:
        raise HTTPException(404)

@app.post("/abo_stat")
async def abo_stat(dati: FormaAnteprima):
    try:
        session = stripe.checkout.Session.retrieve(dati.session_id)
    except:
        raise HTTPException(404)
    if (datetime.fromisoformat(ordini[dati.session_id]["expire_date"]) - datetime.now()) < 0:
        ordini[dati.session_id]["maintenance"] = "expired"
        ordini[dati.session_id]["hosting"] = "expired"
        salva()
        return {"maintenance": "expired", "hosting": "expired"}
    else:
        return {"maintenance": ordini[dati.session_id]["maintenance"], "hosting": ordini[dati.session_id]["hosting"]}

class FormaGetAbo(BaseModel):
    abo: str
    session_id: str

@app.post("/get_abo")
async def get_abo(dati: FormaGetAbo):
    try:
        session = stripe.checkout.Session.retrieve(dati.session_id)
    except:
        raise HTTPException(404)
    if dati.abo == "maintenance":
        sessione = stripe.checkout.Session.create(
            mode="subscription",
            line_items=[
                {
                    "price": "price_1UsRuRAx2MCHb3UGqAeF7R5S",
                    "quantity": 1,
                },
            ],
            metadata={
                "session_id": dati.session_id,
                "abo": dati.abo
            },
            subscription_data={
                "metadata": {
                    "session_id": dati.session_id,
                    "abo": dati.abo
                },
            },
            success_url="https://sites.apilc.ch/developing?abo_id={CHECKOUT_SESSION_ID}",
            cancel_url="https://sites.apilc.ch/developing",
        )

        return {"url": sessione.url}
    elif dati.abo == "hosting":
        sessione = stripe.checkout.Session.create(
            mode="subscription",
            line_items=[
                {
                    "price": "price_1UsRzIAx2MCHb3UGJkpyu9c9",
                    "quantity": 1,
                },
            ],
            metadata={
                "session_id": dati.session_id,
                "abo": dati.abo
            },
            subscription_data={
                "metadata": {
                    "session_id": dati.session_id,
                    "abo": dati.abo
                },
            },
            success_url="https://sites.apilc.ch/developing?abo_id={CHECKOUT_SESSION_ID}",
            cancel_url="https://sites.apilc.ch/developing",
        )

        return {"url": sessione.url}

class FormaAttivazione(BaseModel):
    session_id: str
    abo_id: str

@app.post("/activate_abo")
async def activate_abo(dati: FormaAttivazione):
    try:
        session = stripe.checkout.Session.retrieve(dati.session_id)
        abo_session = stripe.checkout.Session.retrieve(dati.abo_id)
        if abo_session.payment_status != "paid":
            raise HTTPException(400)
    except:
        raise HTTPException(400)
    if abo_session.metadata["abo"] == "maintenance":
        ordini[dati.session_id]["maintenance"] = "active"
        ordini[dati.session_id]["expire_date"] = (datetime.now() + timedelta(days=30)).toisoformat()
    elif abo_session.metadata["abo"] == "hosting":
        ordini[dati.session_id]["hosting"] = "active"
        ordini[dati.session_id]["expire_date"] = (datetime.now() + timedelta(days=30)).toisoformat()

    salva()
    
    msg_text = f"ID: {dati.session_id}\n\nAbbonamento: {abo_session.metadata['abo']}"
    msg = EmailMessage()
    msg["Subject"] = f"Nuovo Abbonamento Sites"
    msg["From"] = formataddr(("Sites by apiLc", EMAIL_USER))
    msg["To"] = EMAIL_PRIVATA
    msg["Date"] = formatdate(localtime=True)
    msg["Message-ID"] = make_msgid(domain="apilc.ch")
    msg["Reply-To"] = EMAIL_USER
    msg["Importance"] = "normal"
    msg.set_content(msg_text)

    with smtplib.SMTP(SMTP_SERVER, SMTP_PORT) as server:
        server.starttls()
        server.login(EMAIL_USER, EMAIL_PASSWORD)
        server.send_message(msg)


    return {"status": "ok"}

@app.post("/webhook")
async def webhook(request: Request):
    payload = await request.body()
    sig_header = request.headers.get("stripe-signature")

    try:
        event = stripe.Webhook.construct_event(payload, sig_header, WEBHOOK_KEY)
    except:
        raise HTTPException(status_code=400)

    if event["type"] == "invoice.paid":
        session = event["data"]["object"]
        metadata = session["subscription_details"]["metadata"]

        ordini[metadata["session_id"]][metadata["abo"]] = "active"
        ordini[metadata["session_id"]]["expire_date"] = (datetime.now() + timedelta(days=30)).toisoformat()
        salva()

    elif event["type"] == "customer.subscription.deleted":
        session = event["data"]["object"]
        metadata = session["metadata"]

        ordini[metadata["session_id"]][metadata["abo"]] = "expired"
        ordini[metadata["session_id"]]["expire_date"] = datetime.now().toisoformat()

        salva()

        msg_text = f"ID: {dati.session_id}\n\nAbbonamento: {abo_session.metadata['abo']}"
        msg = EmailMessage()
        msg["Subject"] = f"Fine Abbonamento Sites"
        msg["From"] = formataddr(("Sites by apiLc", EMAIL_USER))
        msg["To"] = EMAIL_PRIVATA
        msg["Date"] = formatdate(localtime=True)
        msg["Message-ID"] = make_msgid(domain="apilc.ch")
        msg["Reply-To"] = EMAIL_USER
        msg["Importance"] = "normal"
        msg.set_content(msg_text)

        with smtplib.SMTP(SMTP_SERVER, SMTP_PORT) as server:
            server.starttls()
            server.login(EMAIL_USER, EMAIL_PASSWORD)
            server.send_message(msg)

    return {"status": "ok"}
