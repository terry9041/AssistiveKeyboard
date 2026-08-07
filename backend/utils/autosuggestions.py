'''
This module is responsible for generating sentence suggestions for a given patient care category.
It uses the Gemini API to generate sentence suggestions based on the input sentence and the patient care category.

Sources:
- https://pypi.org/project/google-genai/ -> library to interface with Gemini model family API written by Google
- https://github.com/rapidfuzz/RapidFuzz -> library to perform efficient string fuzzy searching for similarity in the English dataset of words
- https://github.com/first20hours/google-10000-english/blob/master/google-10000-english.txt -> common English words dataset crowd-sourced from Google searches
'''

import json
import os
import rapidfuzz
from google import genai
from dotenv import load_dotenv
from utils.strings import parse_markdown_json_block
from utils.logger import logger

load_dotenv()

# define word corpus of Enligh data including common words
ENGLISH_WORDS = []
with open('./data/common_english_words.txt', mode='r') as file:
    ENGLISH_WORDS = file.read().splitlines()


# define constant for Gemini API key
GOOGLE_GEMINI_API_KEY = os.environ.get('GOOGLE_GENAI_API_KEY')

def get_gemini_client() -> genai.Client:
    """Create the Gemini client only when AI sentence suggestions are requested."""
    if not GOOGLE_GEMINI_API_KEY:
        raise ValueError(
            'GOOGLE_GENAI_API_KEY is required for AI sentence suggestions.'
        )

    return genai.Client(api_key=GOOGLE_GEMINI_API_KEY)

# define system prompt templates to make the model more context aware
GEMINI_SYSTEM_PROMPT_SENTENCE_SUGGESTIONS = '''
Your job is to suggest sentences for a patient using an assistive keyboard technology. The patient is categorized as a {care_category} patient. 
You will be given the input sentence they have typed so far, and you must generate 3-5 predictions, while keeping the exact existing wording structure intact.
The format should be a JSON array of strings.
Its important to keep in mind that suggestions relevant to the care category should be prioritized.
'''
GEMINI_MODEL_NAME = 'gemini-2.0-flash'

# default parameters
DEFAULT_CARE_CATEGORY = 'general'
DEFAULT_K_SIMILARITY = 4
DEFAULT_SIMILARITY_THRESHOLD = 80

LOCAL_SENTENCE_COMPLETION_TAILS = {
    'emergency': ['right away.', 'as soon as possible.', 'this is urgent.'],
    'intensive_care': ['when you can.', 'as soon as possible.', 'please.'],
    'palliative_care': ['please.', 'when you can.', 'for comfort.'],
    'general': ['please.', 'when you can.', 'right now.'],
}


def build_ai_system_config(patient_care_category: str):
    patient_care_category = patient_care_category.lower().strip()
    final_system_prompt = GEMINI_SYSTEM_PROMPT_SENTENCE_SUGGESTIONS.format(
        care_category=patient_care_category
    )
    return genai.types.GenerateContentConfig(
        system_instruction=final_system_prompt
    )


def get_local_sentence_suggestions(sentence: str, patient_care_category: str) -> list[str]:
    """Provide useful continuations when the external suggestion service is unavailable."""
    base_sentence = sentence.strip().rstrip(' .,!?:;')
    if not base_sentence:
        return []

    completion_tails = LOCAL_SENTENCE_COMPLETION_TAILS.get(
        patient_care_category.lower().strip(),
        LOCAL_SENTENCE_COMPLETION_TAILS[DEFAULT_CARE_CATEGORY],
    )
    return [f'{base_sentence} {tail}' for tail in completion_tails]


def get_sentence_suggestions_given_sentence(sentence: str, patient_care_category: str = DEFAULT_CARE_CATEGORY) -> list[str]:
    try:
        system_config = build_ai_system_config(patient_care_category)
        gemini_client = get_gemini_client()
        response = gemini_client.models.generate_content(
            model=GEMINI_MODEL_NAME,
            config=system_config,
            contents=sentence
        )

        return parse_markdown_json_block(response.text)
    except Exception as error:
        logger.warning('Gemini sentence suggestions unavailable: %s', error)
        return get_local_sentence_suggestions(sentence, patient_care_category)


def get_top_k_token_predictions(current_token: str, k: int = DEFAULT_K_SIMILARITY) -> list[str]:
    cleaned_token = current_token.strip().lower()
    matching_tokens: list[str] = []

    for word in ENGLISH_WORDS:
        if rapidfuzz.fuzz.ratio(cleaned_token, word) >= DEFAULT_SIMILARITY_THRESHOLD or word.startswith(cleaned_token):
            matching_tokens.append(word)

        if len(matching_tokens) >= k:
            break

    return matching_tokens
