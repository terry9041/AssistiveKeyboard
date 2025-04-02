'''
This file contains utilties in dealing with reading/writing files to disk (when needed)
'''


import os


def remove_file_if_exists(filepath: str) -> str:
    if os.path.exists(filepath):
        os.remove(filepath)
        return True

    return False
