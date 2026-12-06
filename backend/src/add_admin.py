from sqlalchemy import update
import asyncio
from db.session import AsyncSessionLocal
from models.users import UserModel
from core.roles import UserRoles

async def main():
    async with AsyncSessionLocal() as db:
        await db.execute(
            update(UserModel)
            .where(UserModel.email == "ivan@example.com")
            .values(role=UserRoles.Admin)
        )
        await db.commit()
        print("готово")

asyncio.run(main())