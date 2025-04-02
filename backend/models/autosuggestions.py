from pydantic import BaseModel, Field
from typing import Literal


class MedicalTokenSuggestions(BaseModel):
    text: str


class SentenceSuggestionGenerationInput(BaseModel):
    care_category: str
    sentence: str


class TokenSuggestionGenerationInput(BaseModel):
    total_similar_tokens: int = Field(..., gt=0)
    current_token: str
