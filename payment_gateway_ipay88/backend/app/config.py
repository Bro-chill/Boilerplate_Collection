import os
from dotenv import load_dotenv

load_dotenv()

IPAY88_MERCHANT_CODE = os.getenv("IPAY88_MERCHANT_CODE")
IPAY88_MERCHANT_KEY = os.getenv("IPAY88_MERCHANT_KEY")
IPAY88_PAYMENT_URL = os.getenv("IPAY88_PAYMENT_URL", "https://payment.ipay88.com.my/epayment/entry.asp")
IPAY88_REQUERY_URL = os.getenv("IPAY88_REQUERY_URL", "https://payment.ipay88.com.my/epayment/enquiry.asp")
FRONTEND_URL = os.getenv("FRONTEND_URL", "http://localhost:5173")
BACKEND_URL = os.getenv("BACKEND_URL", "http://localhost:8000")
