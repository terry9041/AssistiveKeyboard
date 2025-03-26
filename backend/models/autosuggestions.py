from utils.autosuggestions import get_common_medical_phrases
from pydantic import BaseModel, Field
from typing import Literal


medical_phrases = get_common_medical_phrases(
    filepath="./data/medical_phrases.json")
medical_categories = tuple(medical_phrases.keys())


class SentenceSuggestionGenerationInput(BaseModel):
    care_category: Literal[*medical_categories]
    sentence: str


class TokenSuggestionGenerationInput(BaseModel):
    total_similar_tokens: int = Field(..., gt=0)
    current_token: str
