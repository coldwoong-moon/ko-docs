<!-- 원문: https://docs.pydantic.dev/2.14/api/pydantic_extra_types_timezone_name/ | Pydantic 2.14.4 | 라이선스: MIT | 번역 상태: 완료 -->

# 시간대 이름

<a id="pydantic_extra_types.timezone_name"></a>

시간대 이름의 검증 및 직렬화 모듈입니다.

## `TimeZoneName` {#pydantic_extra_types.timezone_name.TimeZoneName}

기반 클래스: `str`

TimeZoneName은 시간대 이름을 검증하고 직렬화하기 위한 사용자 정의 문자열 서브클래스입니다.

TimeZoneName 클래스는 검증에 IANA 시간대 데이터베이스를 사용합니다. 시간대 이름 검증에 엄격 모드와 비엄격 모드를 모두 지원합니다.

#### 예제:

TimeZoneName 클래스를 사용하는 몇 가지 예제입니다.

##### 일반적인 사용법:

```python
from pydantic_extra_types.timezone_name import TimeZoneName
from pydantic import BaseModel
class Location(BaseModel):
    city: str
    timezone: TimeZoneName

loc = Location(city="New York", timezone="America/New_York")
print(loc.timezone)

>> America/New_York

```

##### 비엄격 모드:

```python

from pydantic_extra_types.timezone_name import TimeZoneName, timezone_name_settings

@timezone_name_settings(strict=False)
class TZNonStrict(TimeZoneName):
    pass

tz = TZNonStrict("america/new_york")

print(tz)

>> america/new_york

```

## `get_timezones` {#pydantic_extra_types.timezone_name.get_timezones}

```python
get_timezones() -> set[str]
```

시간대 제공자를 결정하고 사용할 수 있는 시간대를 반환합니다.

소스 코드: [`pydantic_extra_types/timezone_name.py`](https://github.com/pydantic/pydantic-extra-types/blob/v2.10.6/pydantic_extra_types/timezone_name.py#L45-L57)
