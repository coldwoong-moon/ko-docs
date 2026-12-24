<!-- 원문: https://docs.astral.sh/ruff/rules/fast-api-non-annotated-dependency/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# fast-api-non-annotated-dependency (FAST002)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.8.0">0.8.0</a>에서 추가 ·
분류: [style](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27fast-api-non-annotated-dependency%27%20OR%20FAST002)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Ffastapi%2Frules%2Ffastapi_non_annotated_dependency.rs#L82" target="_blank">소스 보기</a>
</small>

**[FastAPI](../rules.md#fastapi-fast)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

`Depends` 또는 이와 비슷한 것을 사용 중단된 방식으로 쓰는 FastAPI 라우트를 찾아냅니다.

## 왜 나쁜가요?

[FastAPI 문서][FastAPI documentation]는 라우트의 의존성과 매개변수를 정의할 때 `Depends`, `Query` 등을 매개변수의 기본값으로 사용하는 대신 [`typing.Annotated`][typing-annotated]를 사용하도록 권장합니다. 이 방식을 모든 곳에 사용하면 의존성과 매개변수를 일관되고 명확하게 정의하는 데 도움이 됩니다.

`Annotated`는 Python 3.9에서 `typing` 모듈에 추가되었습니다. 하지만 서드파티 패키지인 [`typing_extensions`][typing-extensions]가 이전 버전의 Python에서 사용할 수 있는 백포트를 제공합니다.

## 예제

```python
from fastapi import Depends, FastAPI

app = FastAPI()


async def common_parameters(q: str | None = None, skip: int = 0, limit: int = 100):
    return {"q": q, "skip": skip, "limit": limit}


@app.get("/items/")
async def read_items(commons: dict = Depends(common_parameters)):
    return commons
```

다음과 같이 고칩니다.

```python
from typing import Annotated

from fastapi import Depends, FastAPI

app = FastAPI()


async def common_parameters(q: str | None = None, skip: int = 0, limit: int = 100):
    return {"q": q, "skip": skip, "limit": limit}


@app.get("/items/")
async def read_items(commons: Annotated[dict, Depends(common_parameters)]):
    return commons
```

## 수정 안전성

함수 매개변수의 기본값을 추가, 제거, 변경하면 런타임 동작이 바뀔 수 있으므로 이 수정은 항상 안전하지 않습니다. 또한 사용 중단된 사용 부분 안에 있는 주석이 제거될 수 있습니다.

## 사용 가능 여부

이 규칙은 3.9 이전 Python 버전에서 서드파티 모듈 `typing_extensions`에 의존합니다. 따라서 대상 버전이 3.9 미만이고 [`lint.typing-extensions`][lint.typing-extensions] 린터 옵션으로 `typing_extensions` 임포트를 비활성화한 경우에는 진단이 나오지 않으며 수정도 제공되지 않습니다.

## 옵션

- [`lint.typing-extensions`][lint.typing-extensions]

[fastapi documentation]: https://fastapi.tiangolo.com/tutorial/query-params-str-validations/?h=annotated#advantages-of-annotated
[lint.typing-extensions]: ../settings.md#lint_typing-extensions
[typing-annotated]: https://docs.python.org/3/library/typing.html#typing.Annotated
[typing-extensions]: https://typing-extensions.readthedocs.io/en/stable/
