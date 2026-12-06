from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from api.deps import require_admin
from db.session import get_db
from models.users import UserModel
from repositories.users import UserRepository
from schemas.users import GetUserSchema
from api.deps import get_current_user, require_admin

router = APIRouter()


def get_user_repository(db: AsyncSession = Depends(get_db)) -> UserRepository:
    return UserRepository(db)

@router.get("/me", response_model=GetUserSchema)
async def read_me(current_user: UserModel = Depends(get_current_user)):
    return current_user

@router.get("/", response_model=list[GetUserSchema])
async def get_all_users(
    admin: UserModel = Depends(require_admin),
    repo: UserRepository = Depends(get_user_repository),
):
    return await repo.list_all()