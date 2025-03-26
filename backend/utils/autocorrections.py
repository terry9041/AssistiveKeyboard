from textblob import TextBlob


def autocorrect_text(text: str) -> str:
    blob = TextBlob(text)
    corrected_sentence = str(blob.correct())

    return corrected_sentence


def is_text_already_correct(text: str) -> str:
    blob = TextBlob(text)
    return blob.correct() == blob
