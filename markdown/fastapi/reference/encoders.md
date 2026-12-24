<!-- 원문: https://fastapi.tiangolo.com/reference/encoders/ | FastAPI 0.168.4 | 라이선스: MIT | 번역 상태: 완료 -->

# 인코더 - `jsonable_encoder`

## `fastapi.encoders.jsonable_encoder` {#fastapi.encoders.jsonable_encoder}

```python
jsonable_encoder(
    obj,
    include=None,
    exclude=None,
    by_alias=True,
    exclude_unset=False,
    exclude_defaults=False,
    exclude_none=False,
    custom_encoder=None,
    sqlalchemy_safe=True,
)
```

임의의 객체를 JSON으로 인코딩할 수 있는 것으로 변환합니다.

FastAPI는 반환하는 모든 것이 클라이언트로 전송되기 전에 JSON으로 인코딩될 수 있도록 내부적으로 이 함수를 사용합니다.

직접 사용할 수도 있습니다. 예를 들어 JSON만 지원하는 데이터베이스에 저장하기 전에 객체를 변환할 때 사용합니다.

자세한 내용은 [JSON 호환 가능 인코더에 관한 FastAPI 문서](https://fastapi.tiangolo.com/tutorial/encoder/)를 참고하세요.

**매개변수:**

- **`obj`** (`Any`)

    JSON으로 변환할 입력 객체입니다.

- **`include`** (`IncEx | None`) (기본값: `None`)

    Pydantic의 `include` 매개변수로, 포함할 필드를 설정하기 위해 Pydantic 모델에 전달됩니다.

- **`exclude`** (`IncEx | None`) (기본값: `None`)

    Pydantic의 `exclude` 매개변수로, 제외할 필드를 설정하기 위해 Pydantic 모델에 전달됩니다.

- **`by_alias`** (`bool`) (기본값: `True`)

    Pydantic의 `by_alias` 매개변수로, 출력에 (제공된 경우) 별칭 이름을 사용할지 Python 어트리뷰트 이름을 사용할지 정의하기 위해 Pydantic 모델에 전달됩니다. API에서 별칭을 설정했다면 아마 결과에 그 별칭을 사용하고 싶을 것이므로, `True`로 두는 것이 좋을 것입니다.

- **`exclude_unset`** (`bool`) (기본값: `False`)

    Pydantic의 `exclude_unset` 매개변수로, 명시적으로 설정하지 않은(기본값만 가진) 필드를 출력에서 제외할지 정의하기 위해 Pydantic 모델에 전달됩니다.

- **`exclude_defaults`** (`bool`) (기본값: `False`)

    Pydantic의 `exclude_defaults` 매개변수로, 명시적으로 설정했더라도 기본값과 같은 값을 가진 필드를 출력에서 제외할지 정의하기 위해 Pydantic 모델에 전달됩니다.

- **`exclude_none`** (`bool`) (기본값: `False`)

    Pydantic의 `exclude_none` 매개변수로, `None` 값을 가진 필드를 출력에서 제외할지 정의하기 위해 Pydantic 모델에 전달됩니다.

- **`custom_encoder`** (`dict[Any, Callable[[Any], Any]] | None`) (기본값: `None`)

    Pydantic의 `custom_encoder` 매개변수로, 커스텀 인코더를 정의하기 위해 Pydantic 모델에 전달됩니다.

- **`sqlalchemy_safe`** (`bool`) (기본값: `True`)

    이름이 `_sa`로 시작하는 필드를 출력에서 제외합니다.

    이는 주로 SQLAlchemy 객체와의 호환성을 위한 편법입니다. SQLAlchemy 객체는 `_sa`로 시작하는 이름의 어트리뷰트에 SQLAlchemy 전용 내부 상태를 저장하는데, 그 객체는 JSON으로 직렬화할 수 없습니다(그리고 직렬화해서도 안 됩니다).

[`fastapi/encoders.py`](https://github.com/fastapi/fastapi/blob/0.168.4/fastapi/encoders.py#L129-L366)의 소스 코드
