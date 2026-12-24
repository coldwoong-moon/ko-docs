<!-- 원문: https://docs.pydantic.dev/2.14/api/pydantic_extra_types_coordinate/ | Pydantic 2.14.4 | 라이선스: MIT | 번역 상태: 완료 -->

# 좌표

<a id="pydantic_extra_types.coordinate"></a>

`pydantic_extra_types.coordinate` 모듈은 [`Latitude`](#pydantic_extra_types.coordinate.Latitude), [`Longitude`](#pydantic_extra_types.coordinate.Longitude), [`Coordinate`](#pydantic_extra_types.coordinate.Coordinate) 데이터 타입을 제공합니다.

## `Latitude` {#pydantic_extra_types.coordinate.Latitude}

기반 클래스: `float`

위도 값은 -90과 90 사이(양 끝 포함)여야 합니다.

float와 Decimal 타입을 모두 지원합니다.

```py
from decimal import Decimal
from pydantic import BaseModel
from pydantic_extra_types.coordinate import Latitude

class Location(BaseModel):
    latitude: Latitude

# Using float
location1 = Location(latitude=41.40338)
# Using Decimal
location2 = Location(latitude=Decimal('41.40338'))
```

## `Longitude` {#pydantic_extra_types.coordinate.Longitude}

기반 클래스: `float`

경도 값은 -180과 180 사이(양 끝 포함)여야 합니다.

float와 Decimal 타입을 모두 지원합니다.

```py
from decimal import Decimal
from pydantic import BaseModel

from pydantic_extra_types.coordinate import Longitude

class Location(BaseModel):
    longitude: Longitude

# Using float
location1 = Location(longitude=2.17403)
# Using Decimal
location2 = Location(longitude=Decimal('2.17403'))
```

## `Coordinate` {#pydantic_extra_types.coordinate.Coordinate}

`dataclass`

```python
Coordinate(latitude: Latitude, longitude: Longitude)
```

기반 클래스: `_repr.Representation`

Coordinate는 위도와 경도를 파싱합니다.

`Coordinate` 데이터 타입을 사용하여 좌표를 저장할 수 있습니다. 좌표는 다음 형식 중 하나로 정의할 수 있습니다.

1. 튜플: `(Latitude, Longitude)`. 예: `(41.40338, 2.17403)` 또는 `(Decimal('41.40338'), Decimal('2.17403'))`.
2. `Coordinate` 인스턴스: `Coordinate(latitude=Latitude, longitude=Longitude)`.

```py
from decimal import Decimal
from pydantic import BaseModel

from pydantic_extra_types.coordinate import Coordinate

class Location(BaseModel):
    coordinate: Coordinate

# Using float values
location1 = Location(coordinate=(41.40338, 2.17403))
# > coordinate=Coordinate(latitude=41.40338, longitude=2.17403)

# Using Decimal values
location2 = Location(coordinate=(Decimal('41.40338'), Decimal('2.17403')))
# > coordinate=Coordinate(latitude=41.40338, longitude=2.17403)
```

소스 코드: [`pydantic_extra_types/coordinate.py`](https://github.com/pydantic/pydantic-extra-types/blob/v2.10.6/pydantic_extra_types/coordinate.py)
