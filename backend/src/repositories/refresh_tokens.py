from sqlalchemy.ext.asyncio import AsyncSession
from models.refresh_tokens import RefreshTokenModel
from datetime import datetime, timezone
from sqlalchemy import select

class RefreshTokenRepository:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def find_by_hash(self, hash: str) -> RefreshTokenModel:
         result = await self.db.execute(select(RefreshTokenModel).where(RefreshTokenModel.token_hash == hash))
         return result.scalar_one_or_none()
    
    async def add(self, token:RefreshTokenModel) -> RefreshTokenModel:
        self.db.add(token)
        await self.db.commit()
        await self.db.refresh(token)
        return token
    
    async def delete(self, token:RefreshTokenModel) -> None:
        await self.db.delete(token)
        await self.db.commit()

    async def revoke_all_for_user(self, user_id: int) -> None:
        result = await self.db.execute(
            select(RefreshTokenModel).where(
                RefreshTokenModel.user_id == user_id,
                RefreshTokenModel.revoked_at.is_(None),
            )
        )
        now = datetime.now(timezone.utc)
        for token in result.scalars().all():
            token.revoked_at = now
        await self.db.commit()