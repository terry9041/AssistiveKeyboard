'''
This file instantiates a logger object that can be used to log messages to the console, so debugging our backend is much easier

Sources:
- https://docs.python.org/3/library/logging.html -> official docs for Python 3+ STL
'''

import logging

logger = logging.getLogger("uvicorn")  # bind to uvicorn process for FastAPI