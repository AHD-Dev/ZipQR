# launcher.py
import os
import sys
import multiprocessing
import uvicorn
import webview

def start_api():

    uvicorn.run("app.main:app", host="127.0.0.1", port=29026, log_level="warning")

if __name__ == "__main__":

    multiprocessing.freeze_support()
    

    api_process = multiprocessing.Process(target=start_api)
    api_process.daemon = True
    api_process.start()
    

    webview.create_window("ZipQR Studio", "http://127.0.0.1:29026", width=1280, height=800)
    webview.start()
    

    api_process.terminate()