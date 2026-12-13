import re
from datetime import datetime
from typing import Annotated, Generic, Literal, TypeVar

from pydantic import BaseModel, BeforeValidator, ConfigDict, Field

_CONTROL = re.compile(r"[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]")


def _clean(value: object) -> object:
    """Trim and drop control characters (keeps newlines and tabs) from user text."""
    if isinstance(value, str):
        return _CONTROL.sub("", value).strip()
    return value


Text = Annotated[str, BeforeValidator(_clean)]


class ChatRequest(BaseModel):
    prompt: Text = Field(min_length=1, max_length=4000)
    context: Literal["SQL", "Algorithms", "Programming", "General"] = "General"
    code: Text | None = Field(default=None, max_length=12_000, description="Current editor contents, sent as context")


class ChatResponse(BaseModel):
    text: str
    model: str


# Judge0 CE language ids the playground offers
LANGUAGES: dict[int, str] = {92: "Python 3", 71: "Python 3", 50: "C (GCC)", 54: "C++ (GCC)", 62: "Java"}


class ExecutionRequest(BaseModel):
    language_id: int
    source_code: str = Field(min_length=1, max_length=90_000, description="base64-encoded source")
    stdin: str = Field(default="", max_length=90_000, description="base64-encoded stdin")


class ExecutionResult(BaseModel):
    model_config = ConfigDict(extra="allow")
    status: dict | None = None
    stdout: str | None = None
    stderr: str | None = None
    compile_output: str | None = None
    message: str | None = None
    time: str | None = None
    memory: int | None = None


class SnippetIn(BaseModel):
    title: Text = Field(min_length=2, max_length=120)
    language: Literal["C", "C++", "Python", "Java", "SQL"]
    complexity: Text = Field(default="", max_length=40)
    code: Text = Field(min_length=1, max_length=20_000)
    notes: Text = Field(default="", max_length=1_000)


class Snippet(SnippetIn):
    id: int
    created_at: datetime


class ExperienceIn(BaseModel):
    company: Text = Field(min_length=2, max_length=80)
    role: Text = Field(min_length=2, max_length=80)
    author: Text = Field(default="", max_length=60)
    tags: Text = Field(default="", max_length=200)
    experience: Text = Field(min_length=30, max_length=8_000)
    website: str = Field(default="", max_length=0, description="Honeypot: must stay empty")


class Experience(BaseModel):
    id: int
    company: str
    role: str
    author: str
    tags: str
    experience: str
    created_at: datetime


class FeedbackIn(BaseModel):
    kind: Literal["feedback", "contact"] = "feedback"
    name: Text = Field(default="", max_length=60)
    message: Text = Field(min_length=3, max_length=2_000)
    website: str = Field(default="", max_length=0)


class Feedback(BaseModel):
    id: int
    kind: str
    name: str
    message: str
    created_at: datetime


T = TypeVar("T")


class Page(BaseModel, Generic[T]):
    items: list[T]
    total: int
    limit: int
    offset: int
