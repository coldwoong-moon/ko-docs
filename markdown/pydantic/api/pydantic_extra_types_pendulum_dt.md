<!-- 원문: https://docs.pydantic.dev/2.14/api/pydantic_extra_types_pendulum_dt/ | Pydantic 2.14.4 | 라이선스: MIT | 번역 상태: 완료 -->

# Pendulum

<a id="pydantic_extra_types.pendulum_dt"></a>

네이티브 Pendulum DateTime 객체 구현입니다. Pendulum DateTime 객체의 사본이지만 Pydantic CoreSchema 구현이 포함되어 있습니다. 이를 통해 Pydantic이 DateTime 객체를 검증할 수 있습니다.

## `DateTime` {#pydantic_extra_types.pendulum_dt.DateTime}

기반 클래스: `_DateTime`

`pendulum.DateTime` 객체입니다. 런타임에 이 타입은 자동으로 pendulum.DateTime으로 분해됩니다. Pydantic은 알 수 없는 타입에 대해 오류를 내므로 이 타입이 존재합니다.

```python
from pydantic import BaseModel
from pydantic_extra_types.pendulum_dt import DateTime

class test_model(BaseModel):
    dt: DateTime

print(test_model(dt='2021-01-01T00:00:00+00:00'))

# > test_model(dt=DateTime(2021, 1, 1, 0, 0, 0, tzinfo=FixedTimezone(0, name="+00:00")))
```

## `Time` {#pydantic_extra_types.pendulum_dt.Time}

기반 클래스: `_Time`

`pendulum.Time` 객체입니다. 런타임에 이 타입은 자동으로 pendulum.Time으로 분해됩니다. Pydantic은 알 수 없는 타입에 대해 오류를 내므로 이 타입이 존재합니다.

```python
from pydantic import BaseModel
from pydantic_extra_types.pendulum_dt import Time

class test_model(BaseModel):
    dt: Time

print(test_model(dt='00:00:00'))

# > test_model(dt=Time(0, 0, 0))
```

## `Date` {#pydantic_extra_types.pendulum_dt.Date}

기반 클래스: `_Date`

`pendulum.Date` 객체입니다. 런타임에 이 타입은 자동으로 pendulum.Date로 분해됩니다. Pydantic은 알 수 없는 타입에 대해 오류를 내므로 이 타입이 존재합니다.

```python
from pydantic import BaseModel
from pydantic_extra_types.pendulum_dt import Date

class test_model(BaseModel):
    dt: Date

print(test_model(dt='2021-01-01'))

# > test_model(dt=Date(2021, 1, 1))
```

## `Duration` {#pydantic_extra_types.pendulum_dt.Duration}

기반 클래스: `_Duration`

`pendulum.Duration` 객체입니다. 런타임에 이 타입은 자동으로 pendulum.Duration으로 분해됩니다. Pydantic은 알 수 없는 타입에 대해 오류를 내므로 이 타입이 존재합니다.

```python
from pydantic import BaseModel
from pydantic_extra_types.pendulum_dt import Duration

class test_model(BaseModel):
    delta_t: Duration

print(test_model(delta_t='P1DT25H'))

# > test_model(delta_t=Duration(days=2, hours=1))
```

### `to_iso8601_string` {#pydantic_extra_types.pendulum_dt.Duration.to_iso8601_string}

```python
to_iso8601_string() -> str
```

Duration 객체를 ISO 8601 문자열로 변환합니다.

이 메서드는 표준 ISO 8601 형식 외에 초의 소수 부분과 음수 기간의 표현도 지원합니다.

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `str` | 기간의 ISO 8601 문자열 표현입니다. |

소스 코드: [`pydantic_extra_types/pendulum_dt.py`](https://github.com/pydantic/pydantic-extra-types/blob/v2.10.6/pydantic_extra_types/pendulum_dt.py#L260-L310)
