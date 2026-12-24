<!-- 원문: https://saurabh-kumar.com/python-dotenv/contributing/ | python-dotenv 1.2.4 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

기여하기
============

모든 기여를 환영합니다! [이슈](https://github.com/theskumar/python-dotenv/issues/new)를
열거나 풀 리퀘스트를 보내 주세요.

테스트 실행하기:

    $ uv venv
    $ uv pip install -r requirements.txt
    $ uv pip install -e .
    $ uv ruff check .
    $ uv format .
    $ uv run pytest

또는 [tox](https://pypi.org/project/tox/)가 설치되어 있다면:

    $ tox


pre-commit 사용을 권장합니다:

    $ uv run precommit install


문서는 [mkdocs](https://www.mkdocs.org/)로 게시됩니다:

```shell
$ uv pip install -r requirements-docs.txt
$ uv pip install -e .
$ uv run mkdocs serve
```

문서를 로컬에서 보려면 http://127.0.0.1:8000/ 을 여세요.
