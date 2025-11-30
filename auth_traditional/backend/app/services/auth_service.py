from datetime import datetime, timedelta
from typing import Optional
from jose import JWTError, jwt
from app.config import get_settings
from app.models import User, UserCreate, UserInDB, TokenData
from app.services.supabase_client import get_supabase_admin_client
from app.services.password_service import hash_password, verify_password

settings = get_settings()

ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30
REFRESH_TOKEN_EXPIRE_DAYS = 7


class AuthService:
    def __init__(self):
        self.supabase = get_supabase_admin_client()

    def create_access_token(self, data: dict, expires_delta: Optional[timedelta] = None) -> str:
        to_encode = data.copy()
        expire = datetime.utcnow() + (expires_delta or timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES))
        to_encode.update({"exp": expire, "type": "access"})
        return jwt.encode(to_encode, settings.secret_key, algorithm=ALGORITHM)

    def create_refresh_token(self, data: dict) -> str:
        to_encode = data.copy()
        expire = datetime.utcnow() + timedelta(days=REFRESH_TOKEN_EXPIRE_DAYS)
        to_encode.update({"exp": expire, "type": "refresh"})
        return jwt.encode(to_encode, settings.secret_key, algorithm=ALGORITHM)

    def verify_token(self, token: str, token_type: str = "access") -> Optional[TokenData]:
        try:
            payload = jwt.decode(token, settings.secret_key, algorithms=[ALGORITHM])
            if payload.get("type") != token_type:
                return None
            user_id: str = payload.get("sub")
            email: str = payload.get("email")
            if user_id is None:
                return None
            return TokenData(user_id=user_id, email=email)
        except JWTError:
            return None

    async def get_user_by_email(self, email: str) -> Optional[UserInDB]:
        result = self.supabase.table("users").select("*").eq("email", email).execute()
        if result.data:
            return UserInDB(**result.data[0])
        return None

    async def get_user_by_id(self, user_id: str) -> Optional[User]:
        result = self.supabase.table("users").select("*").eq("id", user_id).execute()
        if result.data:
            user_data = result.data[0]
            return User(**user_data)
        return None

    async def create_user(self, user_data: UserCreate) -> User:
        # Check if user already exists
        existing_user = await self.get_user_by_email(user_data.email)
        if existing_user:
            raise ValueError("Email already registered")
        
        # Create new user
        new_user = {
            "email": user_data.email,
            "full_name": user_data.full_name,
            "hashed_password": hash_password(user_data.password),
            "is_active": True,
            "is_verified": False,
            "created_at": datetime.utcnow().isoformat(),
        }
        
        result = self.supabase.table("users").insert(new_user).execute()
        return User(**result.data[0])

    async def authenticate_user(self, email: str, password: str) -> Optional[User]:
        user = await self.get_user_by_email(email)
        if not user:
            return None
        if not verify_password(password, user.hashed_password):
            return None
        return User(**user.model_dump())
