from pydantic import BaseModel
from typing import Optional


class Token(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    expires_in: int


class TokenData(BaseModel):
    user_id: Optional[str] = None
    email: Optional[str] = None


class OAuthCallback(BaseModel):
    code: str
    state: Optional[str] = None


class OAuthURL(BaseModel):
    url: str
    provider: str
