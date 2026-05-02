from pydantic import BaseModel, EmailStr, Field


class UserCreate(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)


class UserOut(BaseModel):
    id: int
    email: str

    model_config = {"from_attributes": True}


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"


class QueryIn(BaseModel):
    query: str = Field(min_length=1, max_length=4000)
    # Honored only when server DEBUG_RAG=true — emits type=debug SSE events + extra logs.
    debug: bool = False


class UploadOut(BaseModel):
    file_name: str
    chunks: int
