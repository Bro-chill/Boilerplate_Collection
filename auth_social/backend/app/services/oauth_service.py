import httpx
from urllib.parse import urlencode
from typing import Optional, Dict, Any
from app.config import get_settings

settings = get_settings()


class OAuthService:
    @staticmethod
    def get_google_auth_url(state: Optional[str] = None) -> str:
        params = {
            "client_id": settings.google_client_id,
            "redirect_uri": f"{settings.backend_url}/api/auth/google/callback",
            "response_type": "code",
            "scope": "openid email profile",
            "access_type": "offline",
            "prompt": "consent",
        }
        if state:
            params["state"] = state
        return f"https://accounts.google.com/o/oauth2/v2/auth?{urlencode(params)}"

    @staticmethod
    def get_facebook_auth_url(state: Optional[str] = None) -> str:
        params = {
            "client_id": settings.facebook_app_id,
            "redirect_uri": f"{settings.backend_url}/api/auth/facebook/callback",
            "response_type": "code",
            "scope": "email,public_profile",
        }
        if state:
            params["state"] = state
        return f"https://www.facebook.com/v18.0/dialog/oauth?{urlencode(params)}"

    @staticmethod
    async def exchange_google_code(code: str) -> Dict[str, Any]:
        async with httpx.AsyncClient() as client:
            # Exchange code for tokens
            token_response = await client.post(
                "https://oauth2.googleapis.com/token",
                data={
                    "client_id": settings.google_client_id,
                    "client_secret": settings.google_client_secret,
                    "code": code,
                    "grant_type": "authorization_code",
                    "redirect_uri": f"{settings.backend_url}/api/auth/google/callback",
                },
            )
            token_data = token_response.json()
            
            if "error" in token_data:
                raise ValueError(f"Google OAuth error: {token_data.get('error_description', token_data['error'])}")
            
            # Get user info
            user_response = await client.get(
                "https://www.googleapis.com/oauth2/v2/userinfo",
                headers={"Authorization": f"Bearer {token_data['access_token']}"},
            )
            user_data = user_response.json()
            
            return {
                "tokens": token_data,
                "user": {
                    "id": user_data["id"],
                    "email": user_data["email"],
                    "name": user_data.get("name"),
                    "picture": user_data.get("picture"),
                },
            }

    @staticmethod
    async def exchange_facebook_code(code: str) -> Dict[str, Any]:
        async with httpx.AsyncClient() as client:
            # Exchange code for tokens
            token_response = await client.get(
                "https://graph.facebook.com/v18.0/oauth/access_token",
                params={
                    "client_id": settings.facebook_app_id,
                    "client_secret": settings.facebook_app_secret,
                    "code": code,
                    "redirect_uri": f"{settings.backend_url}/api/auth/facebook/callback",
                },
            )
            token_data = token_response.json()
            
            if "error" in token_data:
                raise ValueError(f"Facebook OAuth error: {token_data['error'].get('message', 'Unknown error')}")
            
            # Get user info
            user_response = await client.get(
                "https://graph.facebook.com/me",
                params={
                    "fields": "id,name,email,picture.type(large)",
                    "access_token": token_data["access_token"],
                },
            )
            user_data = user_response.json()
            
            return {
                "tokens": token_data,
                "user": {
                    "id": user_data["id"],
                    "email": user_data.get("email"),
                    "name": user_data.get("name"),
                    "picture": user_data.get("picture", {}).get("data", {}).get("url"),
                },
            }
