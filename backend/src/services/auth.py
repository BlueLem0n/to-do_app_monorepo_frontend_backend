from services.users import normalize_email
from repositories.users import UserRepository
from models.refresh_tokens import RefreshTokenModel
from repositories.refresh_tokens import RefreshTokenRepository
from core.security import verify_password, create_access_token, create_refresh_token, hash_token
from core.exceptions import IncorrectEmailOrPass
from core.security import decode_token
from core.exceptions import RefreshTokenError, InvalidTokenError
from datetime import datetime, timezone
    
def _as_utc(dt: datetime) -> datetime:
    return dt.replace(tzinfo=timezone.utc) if dt.tzinfo is None else dt

class AuthService:      
    def __init__(self, repo: UserRepository, token_repo: RefreshTokenRepository):
        self.repo = repo 
        self.token_repo = token_repo


    async def authenticate(self, email: str, password: str):
        user = await self.repo.get_by_email(normalize_email(email))
        if user is None or not verify_password(password, user.hashed_password):
            raise IncorrectEmailOrPass
        return user

    async def login(self, email: str, password: str) -> tuple[str, str]:
        user = await self.authenticate(email, password)

        access_token = create_access_token(user.id)
        refresh_token, expires_at = create_refresh_token(user.id)

        await self.token_repo.add(
            RefreshTokenModel(
                user_id=user.id,
                token_hash=hash_token(refresh_token),
                expires_at=expires_at,
            )
        )
        return access_token, refresh_token
    
    async def refresh(self, raw_refresh: str) -> tuple[str, str]:
        # Подпись, срок и тип (InvalidTokenError уйдёт наверх)
        payload = decode_token(raw_refresh, "refresh")
        try:
            user_id = int(payload["sub"])
        except (KeyError, ValueError):
            raise InvalidTokenError()

        # Ищем строку по хешу
        stored = await self.token_repo.find_by_hash(hash_token(raw_refresh))
        if stored is None or stored.user_id != user_id:
            raise RefreshTokenError()

        # Повторное использование: токен уже отозван, значит его украли
        if stored.revoked_at is not None:
            await self.token_repo.revoke_all_for_user(user_id)
            raise RefreshTokenError()

        # Срок жизни
        now = datetime.now(timezone.utc)
        if _as_utc(stored.expires_at) < now:
            raise RefreshTokenError()

        # Ротация: старый отзываем  новый сохраняем
        stored.revoked_at = now
        new_refresh, expires_at = create_refresh_token(user_id)
        new_access = create_access_token(user_id)

        await self.token_repo.add(
            RefreshTokenModel(
                user_id=user_id,
                token_hash=hash_token(new_refresh),
                expires_at=expires_at,
            )
        )
        return new_access, new_refresh
                    
                    
