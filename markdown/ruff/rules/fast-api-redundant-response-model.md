<!-- 원문: https://docs.astral.sh/ruff/rules/fast-api-redundant-response-model/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# fast-api-redundant-response-model (FAST001)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.8.0">0.8.0</a>에서 추가 ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27fast-api-redundant-response-model%27%20OR%20FAST001)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Ffastapi%2Frules%2Ffastapi_redundant_response_model.rs#L67" target="_blank">소스 보기</a>
</small>

**[FastAPI](../rules.md#fastapi-fast)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

선택적 매개변수 `response_model`을 반환 타입과 같은 타입으로 지정한 FastAPI 라우트를 검사합니다.

## 왜 나쁜가요?

FastAPI 라우트는 반환 타입에서 응답 모델 타입을 자동으로 추론하므로, 이를 명시적으로 지정하는 것은 중복입니다.

`response_model` 매개변수는 기본 응답 모델 타입을 재정의하는 데 사용합니다. 예를 들어 직렬화할 수 없는 응답 타입을 다른 타입을 통해 직렬화하도록 `response_model`로 지정할 수 있습니다.

자세한 내용은 [FastAPI 문서](https://fastapi.tiangolo.com/tutorial/response-model/)를 참고하세요.

## 예제

```python
from fastapi import FastAPI
from pydantic import BaseModel

app = FastAPI()


class Item(BaseModel):
    name: str


@app.post("/items/", response_model=Item)
async def create_item(item: Item) -> Item:
    return item
```

다음과 같이 고칩니다.

```python
from fastapi import FastAPI
from pydantic import BaseModel

app = FastAPI()


class Item(BaseModel):
    name: str


@app.post("/items/")
async def create_item(item: Item) -> Item:
    return item
```

## 수정 안전성

`response_model` 인수를 제거하면 런타임 동작과 API 문서 생성이 바뀔 수 있으므로 이 수정은 항상 안전하지 않습니다. 또한 인수를 삭제할 때 데코레이터 안의 주석이 제거될 수 있습니다.
