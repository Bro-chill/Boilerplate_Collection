from fastapi import APIRouter, HTTPException, status, Query
from fastapi.responses import RedirectResponse
from app.services.oauth_service import OAuthService
from app.services.auth_service import AuthService, ACCESS_TOKEN_EXPIRE_MINUTES
from app.models import Token, OAuthURL, UserCreate
from app.config import get_settings

router = APIRouter(prefix="/auth", tags=["Authentication"])
settings = get_settings()


@router.get("/google", response_model=OAuthURL)
async def google_login(state: str = Query(None)):
    """Get Google OAuth URL"""
    url = OAuthService.get_google_auth_url(state)
    return OAuthURL(url=url, provider="google")


@router.get("/google/callback")
async def google_callback(code: str, state: str = None):
    """Handle Google OAuth callback"""
    try:
        oauth_data = await OAuthService.exchange_google_code(code)
        user_info = oauth_data["user"]
        
        auth_service = AuthService()
        user = await auth_service.get_or_create_user(
            UserCreate(
                email=user_info["email"],
                full_name=user_info.get("name"),
                avatar_url=user_info.get("picture"),
                provider="google",
                provider_id=user_info["id"],
            )
        )
        
        access_token = auth_service.create_access_token(
            data={"sub": user.id, "email": user.email}
        )
        refresh_token = auth_service.create_refresh_token(
            data={"sub": user.id, "email": user.email}
        )
        
        # Redirect to frontend with tokens
        redirect_url = f"{settings.frontend_url}/auth/callback?access_token={access_token}&refresh_token={refresh_token}"
        return RedirectResponse(url=redirect_url)
        
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))


@router.get("/facebook", response_model=OAuthURL)
async def facebook_login(state: str = Query(None)):
    """Get Facebook OAuth URL"""
    url = OAuthService.get_facebook_auth_url(state)
    return OAuthURL(url=url, provider="facebook")


@router.get("/facebook/callback")
async def facebook_callback(code: str, state: str = None):
    """Handle Facebook OAuth callback"""
    try:
        oauth_data = await OAuthService.exchange_facebook_code(code)
        user_info = oauth_data["user"]
        
        if not user_info.get("email"):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Email permission is required",
            )
        
        auth_service = AuthService()
        user = await auth_service.get_or_create_user(
            UserCreate(
                email=user_info["email"],
                full_name=user_info.get("name"),
                avatar_url=user_info.get("picture"),
                provider="facebook",
                provider_id=user_info["id"],
            )
        )
        
        access_token = auth_service.create_access_token(
            data={"sub": user.id, "email": user.email}
        )
        refresh_token = auth_service.create_refresh_token(
            data={"sub": user.id, "email": user.email}
        )
        
        redirect_url = f"{settings.frontend_url}/auth/callback?access_token={access_token}&refresh_token={refresh_token}"
        return RedirectResponse(url=redirect_url)
        
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))


@router.post("/refresh", response_model=Token)
async def refresh_token(refresh_token: str):
    """Refresh access token"""
    auth_service = AuthService()
    token_data = auth_service.verify_token(refresh_token, token_type="refresh")
    
    if token_data is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired refresh token",
        )
    
    new_access_token = auth_service.create_access_token(
        data={"sub": token_data.user_id, "email": token_data.email}
    )
    new_refresh_token = auth_service.create_refresh_token(
        data={"sub": token_data.user_id, "email": token_data.email}
    )
    
    return Token(
        access_token=new_access_token,
        refresh_token=new_refresh_token,
        expires_in=ACCESS_TOKEN_EXPIRE_MINUTES * 60,
    )
