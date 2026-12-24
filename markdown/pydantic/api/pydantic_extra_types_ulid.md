<!-- 원문: https://docs.pydantic.dev/2.14/api/pydantic_extra_types_ulid/ | Pydantic 2.14.4 | 라이선스: MIT | 번역 상태: 완료 -->

# ULID

<a id="pydantic_extra_types.ulid"></a>

`pydantic_extra_types.ULID` 모듈은 [`ULID`] 데이터 타입을 제공합니다.

이 클래스는 [ULID 명세](https://github.com/ulid/spec#implementations-in-other-languages)에 따라 검증하는 [python-ulid] 패키지에 의존합니다.

## `ULID` {#pydantic_extra_types.ulid.ULID}

`dataclass`

```python
ULID(ulid: _ULID)
```

기반 클래스: `_repr.Representation`

[ULID 명세](https://github.com/ulid/spec#implementations-in-other-languages)에 따라 검증하는 [python-ulid](https://pypi.org/project/python-ulid/) 패키지의 래퍼입니다.

소스 코드: [`pydantic_extra_types/ulid.py`](https://github.com/pydantic/pydantic-extra-types/blob/v2.10.6/pydantic_extra_types/ulid.py)
