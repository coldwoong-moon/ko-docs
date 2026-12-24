<!-- 원문: https://docs.astral.sh/ruff/rules/fast-api-unused-path-parameter/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# fast-api-unused-path-parameter (FAST003)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.10.0">0.10.0</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27fast-api-unused-path-parameter%27%20OR%20FAST003)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Ffastapi%2Frules%2Ffastapi_unused_path_parameter.rs#L67" target="_blank">소스 보기</a>
</small>

**[FastAPI](../rules.md#fastapi-fast)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

라우트 경로에 선언했지만 함수 시그니처에는 포함하지 않은 경로 매개변수가 있는 FastAPI 라우트를 찾아냅니다.

## 왜 나쁜가요?

경로 매개변수는 URL 경로에서 값을 추출하는 데 사용합니다.

경로 매개변수를 라우트 경로에 선언했지만 함수 시그니처에는 선언하지 않으면 함수 본문에서 접근할 수 없으며, 이는 실수일 가능성이 높습니다.

경로 매개변수를 라우트 경로에 선언했더라도 함수 시그니처에서 위치 전용 인수로 선언했다면, FastAPI가 그 매개변수를 주입하지 않으므로 역시 함수 본문에서 접근할 수 없습니다.

## 알려진 문제

경로 매개변수가 유효한 Python 식별자가 *아니면*(예: `user_id`가 아닌 `user-id`) FastAPI가 이를 정규화합니다. 그러나 FastAPI의 정규화 동작은 문서화되어 있지 않으므로 이 규칙은 그런 경로 매개변수를 그냥 무시합니다.

## 예제

```python
from fastapi import FastAPI

app = FastAPI()


@app.get("/things/{thing_id}")
async def read_thing(query: str): ...
```

다음과 같이 고칩니다.

```python
from fastapi import FastAPI

app = FastAPI()


@app.get("/things/{thing_id}")
async def read_thing(thing_id: int, query: str): ...
```

## 수정 안전성

함수 시그니처를 수정하면 코드의 동작이 바뀔 수 있으므로 이 규칙의 수정은 안전하지 않은 것으로 표시됩니다.
