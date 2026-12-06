from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.ext.asyncio import AsyncSession


from db.session import get_db
from schemas.users import TokenSchema, UserCreateSchema, GetUserSchema, RefreshRequestSchema
from core.exceptions import UserAlreadyExistsError, IncorrectEmailOrPass, InvalidTokenError, RefreshTokenError
from repositories.users import UserRepository
from repositories.refresh_tokens import RefreshTokenRepository
from services.users import UserService
from services.auth import AuthService

router = APIRouter()


def get_user_service(db: AsyncSession = Depends(get_db)) -> UserService:
    return UserService(UserRepository(db))
def get_auth_service(db: AsyncSession = Depends(get_db)) -> AuthService:
    return AuthService(UserRepository(db), RefreshTokenRepository(db))

@router.post("/register", response_model=GetUserSchema, status_code=status.HTTP_201_CREATED)
async def register(user_data: UserCreateSchema, service: UserService = Depends(get_user_service)):
    try: 
        return await service.register(user_data)
    except UserAlreadyExistsError: 
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Пользователь с таким email уже существует",
        )


@router.post("/login", response_model=TokenSchema)
async def login(
    form_data: OAuth2PasswordRequestForm = Depends(),
    service: AuthService = Depends(get_auth_service),
):
    try:
        access_token, refresh_token = await service.login(form_data.username, form_data.password)
    except IncorrectEmailOrPass:
           raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Неверный email или пароль",
            headers={"WWW-Authenticate": "Bearer"},
        )
    return TokenSchema(access_token=access_token, refresh_token=refresh_token)

@router.post("/refresh", response_model=TokenSchema)
async def refresh(
    data: RefreshRequestSchema,
    service: AuthService = Depends(get_auth_service),
):
    try:
        access_token, refresh_token = await service.refresh(data.refresh_token)
    except (InvalidTokenError, RefreshTokenError):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Недействительный refresh-токен",
            headers={"WWW-Authenticate": "Bearer"},
        )
    return TokenSchema(access_token=access_token, refresh_token=refresh_token)
