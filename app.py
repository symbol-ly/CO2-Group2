
from flask import Flask, render_template
from pathlib import Path
import json

app = Flask(
    __name__,
    static_folder="public",
    static_url_path=""
)

BASE_DIR = Path(__file__).resolve().parent


def load_contents():

    file_path = BASE_DIR / "contents.json"

    with open(file_path, "r", encoding="utf-8") as file:
        return json.load(file)


@app.route("/")
def home():

    pages = load_contents()

    return render_template(
        "index.html",
        pages=pages,
        book_title="LIKHA"
    )


if __name__ == "__main__":
    app.run(debug=False)
