from fastapi import FastAPI, Request, Response
from dotenv import load_dotenv
from fastapi.middleware.cors import CORSMiddleware
from utils.autosuggestions import get_sentence_suggestions_given_sentence, get_top_k_token_predictions
from utils.autocorrections import autocorrect_text, is_text_already_correct
from models.autosuggestions import SentenceSuggestionGenerationInput, TokenSuggestionGenerationInput
import uvicorn
import os

APP_TITLE = 'Medical Text Correction and Suggestion API'
APP_DESCRIPTION = '''
This API provides the following functionalities:
- Autocorrect medical text
- Generate sentence suggestions based on the input sentence and care category
- Generate token suggestions based on the input token
- Get common medical phrases
'''

# define the FastAPI app instance
app = FastAPI(
    title=APP_TITLE,
    description=APP_DESCRIPTION,
)


# define the cors configuration for FE communication with the server

# Added a rstrip here as the os.getenv might return a string with a trailing slash and broke the CORS
origins_allowed: list[str] = [os.getenv('FRONTEND_APP_URL').rstrip('/')]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins_allowed,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Middleware to add cache headers to the response


@app.middleware("http")
async def add_cache_headers(request: Request, call_next):
    response: Response = await call_next(request)
    response.headers["Cache-Control"] = "public, max-age=600"
    return response

# register API routes


@app.post('/autosuggestions/sentences')
def handle_get_sentence_suggestions_with_ai(body: SentenceSuggestionGenerationInput):
    suggestion_result = get_sentence_suggestions_given_sentence(
        body.sentence, body.care_category)

    return {
        "success": "ok",
        "data": {
            "original_sentence": body.sentence,
            "suggestions": suggestion_result
        }
    }


@app.post('/autosuggestions/tokens')
def handle_get_token_suggestions(body: TokenSuggestionGenerationInput):
    token_suggestions = get_top_k_token_predictions(
        body.current_token, body.total_similar_tokens)

    return {
        "success": "ok",
        "data": {
            "original_token": body.current_token,
            "suggestions": token_suggestions
        }
    }


def main():
    load_dotenv()

    server_port = os.environ.get('PORT', 8000)
    server_mode = os.environ.get('MODE', 'dev')

    uvicorn.run("server:app", host="127.0.0.1",
                port=8000, reload=server_mode == 'dev')


if __name__ == "__main__":
    main()
