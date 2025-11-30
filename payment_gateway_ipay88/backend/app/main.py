from fastapi import FastAPI, HTTPException, Request, Form
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import HTMLResponse, RedirectResponse
from pydantic import BaseModel
import hashlib
import httpx
import uvicorn
from typing import Optional
from datetime import datetime

from app.config import (
    IPAY88_MERCHANT_CODE,
    IPAY88_MERCHANT_KEY,
    IPAY88_PAYMENT_URL,
    IPAY88_REQUERY_URL,
    FRONTEND_URL,
    BACKEND_URL,
)

app = FastAPI(title="iPay88 Payment Gateway")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[FRONTEND_URL],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# In-memory storage for demo (use database in production)
payments_db: dict = {}


class PaymentRequest(BaseModel):
    ref_no: str
    amount: float
    currency: str = "MYR"
    prod_desc: str
    user_name: str
    user_email: str
    user_contact: str
    payment_id: int = 2  # 2 = Credit Card


def generate_signature(merchant_key: str, merchant_code: str, ref_no: str, amount: str, currency: str) -> str:
    """Generate iPay88 signature using SHA256"""
    # iPay88 signature format: MerchantKey + MerchantCode + RefNo + Amount + Currency
    # Amount should be in cents (no decimal point)
    amount_cents = amount.replace(".", "").replace(",", "")
    raw_signature = f"{merchant_key}{merchant_code}{ref_no}{amount_cents}{currency}"
    return hashlib.sha256(raw_signature.encode("utf-8")).hexdigest()


def verify_response_signature(
    merchant_key: str, merchant_code: str, payment_id: str, ref_no: str, 
    amount: str, currency: str, status: str
) -> str:
    """Generate response signature for verification"""
    amount_cents = amount.replace(".", "").replace(",", "")
    raw_signature = f"{merchant_key}{merchant_code}{payment_id}{ref_no}{amount_cents}{currency}{status}"
    return hashlib.sha256(raw_signature.encode("utf-8")).hexdigest()


def format_amount(amount: float) -> str:
    """Format amount to 2 decimal places"""
    return f"{amount:.2f}"


@app.get("/api/health")
async def health_check():
    return {"status": "healthy"}


@app.post("/api/create-payment")
async def create_payment(request: PaymentRequest):
    """Create payment and return form data for iPay88 redirect"""
    amount_str = format_amount(request.amount)
    
    signature = generate_signature(
        IPAY88_MERCHANT_KEY,
        IPAY88_MERCHANT_CODE,
        request.ref_no,
        amount_str,
        request.currency
    )
    
    # Store payment info
    payments_db[request.ref_no] = {
        "ref_no": request.ref_no,
        "amount": amount_str,
        "currency": request.currency,
        "prod_desc": request.prod_desc,
        "user_name": request.user_name,
        "user_email": request.user_email,
        "status": "pending",
        "created_at": datetime.now().isoformat(),
    }
    
    # Return form data for frontend to submit
    return {
        "payment_url": IPAY88_PAYMENT_URL,
        "form_data": {
            "MerchantCode": IPAY88_MERCHANT_CODE,
            "PaymentId": str(request.payment_id),
            "RefNo": request.ref_no,
            "Amount": amount_str,
            "Currency": request.currency,
            "ProdDesc": request.prod_desc,
            "UserName": request.user_name,
            "UserEmail": request.user_email,
            "UserContact": request.user_contact,
            "Remark": "",
            "Lang": "UTF-8",
            "Signature": signature,
            "ResponseURL": f"{BACKEND_URL}/api/payment-response",
            "BackendURL": f"{BACKEND_URL}/api/payment-backend",
        }
    }


@app.post("/api/payment-response")
async def payment_response(
    MerchantCode: str = Form(...),
    PaymentId: str = Form(...),
    RefNo: str = Form(...),
    Amount: str = Form(...),
    Currency: str = Form(...),
    Remark: str = Form(default=""),
    TransId: str = Form(default=""),
    AuthCode: str = Form(default=""),
    Status: str = Form(...),
    ErrDesc: str = Form(default=""),
    Signature: str = Form(...),
):
    """Handle iPay88 response (redirect back to frontend)"""
    # Verify signature
    expected_signature = verify_response_signature(
        IPAY88_MERCHANT_KEY, MerchantCode, PaymentId, RefNo, Amount, Currency, Status
    )
    
    if Signature.lower() != expected_signature.lower():
        # Signature mismatch - possible tampering
        return RedirectResponse(
            url=f"{FRONTEND_URL}/payment-result?ref_no={RefNo}&status=error&message=Invalid signature",
            status_code=303
        )
    
    # Update payment status
    if RefNo in payments_db:
        payments_db[RefNo]["status"] = "success" if Status == "1" else "failed"
        payments_db[RefNo]["trans_id"] = TransId
        payments_db[RefNo]["auth_code"] = AuthCode
        payments_db[RefNo]["error_desc"] = ErrDesc
    
    # Redirect to frontend with result
    status_text = "success" if Status == "1" else "failed"
    return RedirectResponse(
        url=f"{FRONTEND_URL}/payment-result?ref_no={RefNo}&status={status_text}&trans_id={TransId}",
        status_code=303
    )


@app.post("/api/payment-backend")
async def payment_backend(
    MerchantCode: str = Form(...),
    PaymentId: str = Form(...),
    RefNo: str = Form(...),
    Amount: str = Form(...),
    Currency: str = Form(...),
    Remark: str = Form(default=""),
    TransId: str = Form(default=""),
    AuthCode: str = Form(default=""),
    Status: str = Form(...),
    ErrDesc: str = Form(default=""),
    Signature: str = Form(...),
):
    """Handle iPay88 backend notification (server-to-server)"""
    # Verify signature
    expected_signature = verify_response_signature(
        IPAY88_MERCHANT_KEY, MerchantCode, PaymentId, RefNo, Amount, Currency, Status
    )
    
    if Signature.lower() != expected_signature.lower():
        return "INVALID SIGNATURE"
    
    # Update payment status in database
    if RefNo in payments_db:
        payments_db[RefNo]["status"] = "success" if Status == "1" else "failed"
        payments_db[RefNo]["trans_id"] = TransId
        payments_db[RefNo]["auth_code"] = AuthCode
        payments_db[RefNo]["error_desc"] = ErrDesc
        payments_db[RefNo]["backend_notified"] = True
    
    # TODO: Fulfill order, send confirmation email, etc.
    
    # Return RECEIVEOK to acknowledge receipt
    return "RECEIVEOK"


@app.get("/api/payment-status/{ref_no}")
async def get_payment_status(ref_no: str):
    """Get payment status by reference number"""
    if ref_no not in payments_db:
        raise HTTPException(status_code=404, detail="Payment not found")
    
    return payments_db[ref_no]


@app.post("/api/requery")
async def requery_payment(ref_no: str, amount: float):
    """Requery payment status from iPay88"""
    amount_str = format_amount(amount)
    
    async with httpx.AsyncClient() as client:
        response = await client.post(
            IPAY88_REQUERY_URL,
            data={
                "MerchantCode": IPAY88_MERCHANT_CODE,
                "RefNo": ref_no,
                "Amount": amount_str,
            }
        )
    
    # iPay88 returns plain text response
    result = response.text.strip()
    
    # Parse response (format varies based on status)
    # 00 = Successful, others = error codes
    return {"ref_no": ref_no, "requery_result": result}


@app.get("/api/payment-methods")
async def get_payment_methods():
    """Return available iPay88 payment methods"""
    return {
        "methods": [
            {"id": 2, "name": "Credit Card (MYR)"},
            {"id": 6, "name": "Maybank2U"},
            {"id": 8, "name": "Alliance Online"},
            {"id": 10, "name": "AmOnline"},
            {"id": 14, "name": "RHB Online"},
            {"id": 15, "name": "Hong Leong Online"},
            {"id": 20, "name": "CIMB Clicks"},
            {"id": 31, "name": "Public Bank Online"},
            {"id": 102, "name": "Bank Rakyat"},
            {"id": 103, "name": "Affin Online"},
            {"id": 124, "name": "BSN Online"},
            {"id": 134, "name": "Bank Islam"},
            {"id": 152, "name": "UOB"},
            {"id": 166, "name": "Bank Muamalat"},
            {"id": 167, "name": "OCBC Online"},
            {"id": 168, "name": "Standard Chartered"},
            {"id": 173, "name": "HSBC Online"},
            {"id": 198, "name": "KFH"},
            {"id": 199, "name": "Boost"},
            {"id": 210, "name": "ShopeePay"},
            {"id": 211, "name": "Touch n Go eWallet"},
            {"id": 212, "name": "GrabPay"},
            {"id": 523, "name": "FPX B2B - CIMB"},
        ]
    }


if __name__ == "__main__":
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
