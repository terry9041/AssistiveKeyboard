import json
import os
import rapidfuzz
from google import genai
from dotenv import load_dotenv
from utils.strings import parse_markdown_json_block
from nltk.corpus import words as nltk_words

load_dotenv()

# define word corpus of Enligh data
ENGLISH_WORDS = set(nltk_words.words())

# define constant for Gemini API key
GOOGLE_GEMINI_API_KEY = os.environ.get('GOOGLE_GENAI_API_KEY')

# define client object to communicate with the LLM APIs from various third-party
gemini_client = genai.Client(api_key=GOOGLE_GEMINI_API_KEY)

# define system prompt templates to make the model more context aware
GEMINI_SYSTEM_PROMPT_SENTENCE_SUGGESTIONS = '''
Your job is to suggest sentences for a patient using an assistive keyboard technology. The patient is categorized as a {care_category} patient. 
You will be given the input sentence they have typed so far, and you must generate 3-5 predictions, while keeping the exact existing wording structure intact.
The format should be a JSON array of strings.
Its important to keep in mind that suggestions relevant to the care category should be prioritized.
'''


def build_ai_system_config(patient_care_category: str):
    patient_care_category = patient_care_category.lower().strip()
    final_system_prompt = GEMINI_SYSTEM_PROMPT_SENTENCE_SUGGESTIONS.format(
        care_category=patient_care_category
    )
    return genai.types.GenerateContentConfig(
        system_instruction=final_system_prompt
    )


def get_sentence_suggestions_given_sentence(sentence: str, patient_care_categort: str = "general") -> list[str]:
    system_config = build_ai_system_config(patient_care_categort)
    response = gemini_client.models.generate_content(
        model="gemini-2.0-flash",
        config=system_config,
        contents=sentence
    )

    return parse_markdown_json_block(response.text)


def get_top_k_token_predictions(current_token: str, k: int = 4) -> list[str]:
    fuzzy_matches = rapidfuzz.process.extract(
        current_token, ENGLISH_WORDS, limit=k)

    return [match[0] for match in fuzzy_matches]


def get_common_medical_phrases(filepath: str) -> dict:
    medical_phrases = None
    with open(filepath, mode='r') as file:
        contents = file.read()
        medical_phrases = json.loads(contents)

        return medical_phrases
