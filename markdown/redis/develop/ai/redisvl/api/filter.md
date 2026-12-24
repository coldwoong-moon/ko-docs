<!-- 원문: https://redis.io/docs/latest/develop/ai/redisvl/api/filter/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 필터

<a id="filter-api"></a>

## FilterExpression

### `class FilterExpression(_filter=None, operator=None, left=None, right=None)`

FilterExpression은 RedisVL에서 필터의 논리적 조합입니다.

FilterExpression은 & 및 | 연산자로 결합하여 Redis 쿼리 언어로 평가되는 복잡한 표현식을 만들 수 있습니다.

사용자가 Redis 쿼리 언어를 몰라도 복잡한 쿼리를 만들 수 있는 인터페이스를 제공합니다.

```python
from redisvl.query.filter import Tag, Num

brand_is_nike = Tag("brand") == "nike"
price_is_over_100 = Num("price") < 100
f = brand_is_nike & price_is_over_100

print(str(f))

>> (@brand:{nike} @price:[-inf (100)])
```

이를 VectorQuery 클래스와 결합하여 쿼리를 만들 수 있습니다.

```python
from redisvl.query import VectorQuery

v = VectorQuery(
    vector=[0.1, 0.1, 0.5, ...],
    vector_field_name="product_embedding",
    return_fields=["product_id", "brand", "price"],
    filter_expression=f,
)
```

!!! note "참고"

    `Tag("g") == []`처럼 어떤 문서와도 일치할 수 없는 필터는 아무것도 일치하지 않는 절로 렌더링됩니다. 이 절은 `&`에서는 유지되어 결과를 없음으로 좁히고, 다른 피연산자가 이미 결과인 `|`에서는 제거됩니다. `*`(`None` 또는 빈 컬렉션에 대한 `!=`에서 나옴)는 아무것도 제한하지 않으며 두 연산자 모두에서 생략되므로, `(Tag("f") == None) | (Tag("g") == [])`는 여전히 아무것도 일치하지 않습니다.

!!! note "참고"

    필터 표현식은 일반적으로 직접 호출하지 않습니다. 대신 & 및 | 연산자로 필터 문을 결합하여 만듭니다.

- **매개변수:**

    - **\_filter** (*str* *|* *None*)
    - **operator** (*FilterOperator* *|* *None*)
    - **left** ([FilterExpression](#filterexpression) *|* *None*)
    - **right** ([FilterExpression](#filterexpression) *|* *None*)

## Tag

### `class Tag(field)`

Tag 필터는 Tag 필드에 적용할 수 있습니다.

!!! note "참고"

    빈 값은 빈 태그 집합을 나타내는 구문이 없는 Redis를 따릅니다. `None`은 제약이 없음을 의미하며 `*`로 렌더링됩니다. 빈 컬렉션(`[]`, `()`, `set()` 또는 `None`만 들어 있는 컬렉션)은 태그를 선택하지 않으므로 `==`와 `%`는 어떤 문서와도 일치하지 않습니다. 이를 `&`로 결합하면 아무것도 일치하지 않고, `|`로 결합하면 다른 쪽의 일치 결과가 그대로 유지됩니다. 빈 컬렉션에 대한 `!=`는 아무것도 제외하지 않으며 `*`로 렌더링됩니다. `""`는 그 자체로 하나의 태그이며 `@field:{""}`로 렌더링됩니다. 여기에는 DIALECT 2 이상과 필드의 `INDEXEMPTY`가 필요합니다. `INDEXEMPTY`가 없으면 서버가 일부 쿼리 위치에서는 이를 거부하고 다른 위치에서는 조용히 결과를 반환하므로, 그러한 필드에는 사용하지 마세요. `Text`가 `""`를 거부하는 이유는 올바르게 인덱싱된 필드에서도 서버 측 실패가 발생하기 때문이며, 이 경우는 `INDEXEMPTY` 없이 인덱싱된 필드에서만 실패합니다.

```python
from redisvl.query.filter import Tag

allowed = (Tag("tenant") == "acme") & (Tag("groups") == user_groups)
# user_groups == []  ->  matches no document
```

- **매개변수:**
    **field** (*str*)

#### `__eq__(other)`

Tag 같음 필터 표현식을 만듭니다.

- **매개변수:**
    **other** (*Union* *[* *List* *[* *str* *]* *,* *str* *]*): 필터링할 태그입니다.
- **반환 타입:**
    [FilterExpression](#filterexpression)

```python
from redisvl.query.filter import Tag

f = Tag("brand") == "nike"
```

#### `__mod__(other)`

패턴 일치를 위한 Tag 와일드카드 필터 표현식을 만듭니다.

`*` 문자를 사용하여 태그 필드에서 와일드카드 패턴 일치를 할 수 있습니다. 같음 연산자와 달리 와일드카드는 이스케이프되지 않으므로 접두사(`"tech*"`), 접미사(`"*tech"`), 중간(`"*tech*"`) 일치처럼 어느 위치에나 와일드카드가 있는 패턴을 사용할 수 있습니다.

- **매개변수:**
    **other** (*Union* *[* *List* *[* *str* *]* *,* *str* *]*): 필터링할 태그 패턴입니다.
    와일드카드 일치에는 `*`를 사용하세요(예: `"tech*"`, `"*tech"` 또는 `"*tech*"`).
- **반환 타입:**
    [FilterExpression](#filterexpression)

```python
from redisvl.query.filter import Tag

f = Tag("category") % "tech*"               # Prefix match
f = Tag("category") % "*tech"               # Suffix match
f = Tag("category") % "*tech*"              # Contains match
f = Tag("category") % "elec*|*soft"         # Multiple wildcard patterns
f = Tag("category") % ["tech*", "*science"] # List of patterns
```

#### `__ne__(other)`

Tag 같지 않음 필터 표현식을 만듭니다.

- **매개변수:**
    **other** (*Union* *[* *List* *[* *str* *]* *,* *str* *]*): 필터링할 태그입니다.
- **반환 타입:**
    [FilterExpression](#filterexpression)

```python
from redisvl.query.filter import Tag
f = Tag("brand") != "nike"
```

#### `__str__()`

Tag 필터의 Redis 쿼리 문자열을 반환합니다.

- **반환 타입:**
    str

## Text

### `class Text(field)`

Text는 Redis 인덱스의 텍스트 필드를 나타내는 FilterField입니다.

!!! note "참고"

    `==`와 `!=`는 값을 리터럴 구문으로 일치시키며, 문서 자체의 텍스트가 인덱싱된 방식으로 읽습니다. 구두점은 용어를 구분하고 `\`는 뒤에 오는 것을 용어에 결합하므로, `user@x.com`, `C:\Users\bob`, `foo\-bar`는 모든 쿼리 방언에서 각각 해당 텍스트가 들어 있는 문서와 일치합니다. 이스케이프된 따옴표(`\"`)가 있거나 `_` 또는 다른 이스케이프된 백슬래시 앞에 이스케이프된 백슬래시가 있는 저장된 텍스트는 이 방식으로 일치시킬 수 없으며, 중국어처럼 다르게 토큰화하는 `LANGUAGE`가 있는 인덱스는 기본 토크나이저가 나눌 텍스트를 놓칠 수 있습니다. 구두점이나 공백만 있는 값처럼 용어를 남기지 않는 값은 `==`로는 어떤 문서와도 일치할 수 없고 `!=`로는 모든 문서와 일치하게 되므로 `ValueError`를 발생시킵니다. NUL이 들어 있는 값도 인덱서가 그곳에서 텍스트 읽기를 멈추기 때문에 마찬가지입니다. 불용어는 인덱스에 따라 다르므로 확인하지 않습니다. DIALECT 1에서는 불용어로 시작하는 구문이 구문 오류이고, 이후 방언에서는 불용어로만 된 구문이 `==`로는 어떤 문서와도 일치하지 않고 `!=`로는 모든 문서와 일치합니다. `%`는 패턴 연산자이며 값을 그대로 삽입합니다.

빈 문자열은 `ValueError`를 발생시킵니다. 제약이 없도록 하려면 `None`을 전달하세요.

- **매개변수:**
    **field** (*str*)

#### `__eq__(other)`

Text 같음 필터 표현식을 만듭니다. 이 표현식은 제공된 용어에 정확한 일치를 적용하는 필터를 생성합니다.

- **매개변수:**
    **other** (*str*): 필터링할 텍스트 값입니다.
- **예외:**
    **ValueError**: 값이 비어 있거나, NUL이 들어 있거나, 검색할 수 있는 용어를 남기지 않는 경우
- **반환 타입:**
    [FilterExpression](#filterexpression)

```python
from redisvl.query.filter import Text

f = Text("job") == "engineer"
```

#### `__mod__(other)`

Text "LIKE" 필터 표현식을 만듭니다. 제공된 용어의 와일드카드(\*), 퍼지 일치(%%), 조합(|)과 같은 다양한 추가 연산자를 사용할 수 있는 필터를 생성하는 유연한 표현식입니다.

- **매개변수:**
    **other** (*str*): 필터링할 텍스트 값입니다.
- **반환 타입:**
    [FilterExpression](#filterexpression)

```python
from redisvl.query.filter import Text

f = Text("job") % "engine*"         # suffix wild card match
f = Text("job") % "%%engine%%"      # fuzzy match w/ Levenshtein Distance
f = Text("job") % "engineer|doctor" # contains either term in field
f = Text("job") % "engineer doctor" # contains both terms in field
```

!!! note "참고"

    값은 원시 상태로 삽입되며, 그래서 `*`, `%%`, `|`가 작동합니다. 따라서 `)`가 들어 있는 값은 이 절을 닫고, 나머지는 주변 필터를 벗어나 쿼리 구문으로 파싱됩니다. 자체 코드가 구성하는 패턴만 전달하세요. 직접 구성하지 않은 값에는 값을 리터럴 구문으로 일치시키는 `==`를 사용하세요.

#### `__ne__(other)`

Text 같지 않음 필터 표현식을 만듭니다. 이 표현식은 제공된 용어의 정확한 일치에 대한 부정 필터를 생성합니다. 같음 필터 표현식의 반대입니다.

- **매개변수:**
    **other** (*str*): 필터링할 텍스트 값입니다.
- **예외:**
    **ValueError**: 값이 비어 있거나, NUL이 들어 있거나, 검색할 수 있는 용어를 남기지 않는 경우
- **반환 타입:**
    [FilterExpression](#filterexpression)

```python
from redisvl.query.filter import Text

f = Text("job") != "engineer"
```

#### `__str__()`

Text 필터의 Redis 쿼리 문자열을 반환합니다.

- **반환 타입:**
    str

## Num

### `class Num(field)`

Num은 Redis 인덱스의 숫자 필드를 나타내는 FilterField입니다.

- **매개변수:**
    **field** (*str*)

#### `__eq__(other)`

숫자 같음 필터 표현식을 만듭니다.

- **매개변수:**
    **other** (*Union* *[* *int* *,* *float* *]*): 필터링할 값입니다.
- **반환 타입:**
    [FilterExpression](#filterexpression)

```python
from redisvl.query.filter import Num
f = Num("zipcode") == 90210
```

#### `__ge__(other)`

숫자 크거나 같음 필터 표현식을 만듭니다.

- **매개변수:**
    **other** (*Union* *[* *int* *,* *float* *]*): 필터링할 값입니다.
- **반환 타입:**
    [FilterExpression](#filterexpression)

```python
from redisvl.query.filter import Num

f = Num("age") >= 18
```

#### `__gt__(other)`

숫자 보다 큼 필터 표현식을 만듭니다.

- **매개변수:**
    **other** (*Union* *[* *int* *,* *float* *]*): 필터링할 값입니다.
- **반환 타입:**
    [FilterExpression](#filterexpression)

```python
from redisvl.query.filter import Num

f = Num("age") > 18
```

#### `__le__(other)`

숫자 작거나 같음 필터 표현식을 만듭니다.

- **매개변수:**
    **other** (*Union* *[* *int* *,* *float* *]*): 필터링할 값입니다.
- **반환 타입:**
    [FilterExpression](#filterexpression)

```python
from redisvl.query.filter import Num

f = Num("age") <= 18
```

#### `__lt__(other)`

숫자 보다 작음 필터 표현식을 만듭니다.

- **매개변수:**
    **other** (*Union* *[* *int* *,* *float* *]*): 필터링할 값입니다.
- **반환 타입:**
    [FilterExpression](#filterexpression)

```python
from redisvl.query.filter import Num

f = Num("age") < 18
```

#### `__ne__(other)`

숫자 같지 않음 필터 표현식을 만듭니다.

- **매개변수:**
    **other** (*Union* *[* *int* *,* *float* *]*): 필터링할 값입니다.
- **반환 타입:**
    [FilterExpression](#filterexpression)

```python
from redisvl.query.filter import Num

f = Num("zipcode") != 90210
```

#### `__str__()`

숫자 필터의 Redis 쿼리 문자열을 반환합니다.

- **반환 타입:**
    str

#### `between(start, end, inclusive='both')`

두 숫자 값 사이의 값을 검색하는 연산자입니다.

- **매개변수:**

    - **start** (*Union* *[* *int* *,* *float* *]*): 범위의 하한입니다.
    - **end** (*Union* *[* *int* *,* *float* *]*): 범위의 상한입니다.
    - **inclusive** (*str* *,* *optional*): 포함할 경계입니다. "both", "neither", "left", "right" 중 하나입니다.
        기본값은 "both"입니다.

- **예외:**

    - **TypeError**: 어느 한 경계가 `int`, `float` 또는 다른 `numbers.Real`이 아닌 경우입니다.
        numpy 스칼라는 해당하지만 `Decimal`과 `str`은 해당하지 않습니다.
    - **ValueError**: 어느 한 경계가 NaN이거나, `inclusive`가 허용되는 네 가지 값 중 하나가 아닌 경우입니다.

- **반환 타입:**
    [FilterExpression](#filterexpression)

```python
from redisvl.query.filter import Num

f = Num("age").between(18, 65)
f = Num("age").between(18, 65, inclusive="neither")
```

## Geo

### `class Geo(field)`

Geo는 Redis 인덱스의 지리(경도, 위도) 필드를 나타내는 FilterField입니다.

!!! note "참고"

    Redis는 +/-85.05112878도(EPSG:900913) 이내의 위도만 인덱싱합니다. 이보다 극에 가까운 문서나 쿼리 중심은 조용히 제외됩니다. 반경에 관계없이 쿼리가 오류도 결과도 반환하지 않습니다.

- **매개변수:**
    **field** (*str*)

#### `__eq__(other)`

지정된 GeoRadius 안의 지리 필터를 만듭니다.

- **매개변수:**
    **other** ([GeoRadius](#georadius)): 필터링할 지리적 사양입니다.
- **반환 타입:**
    [FilterExpression](#filterexpression)

```python
from redisvl.query.filter import Geo, GeoRadius

f = Geo("location") == GeoRadius(-122.4194, 37.7749, 1, unit="m")
```

#### `__ne__(other)`

지정된 GeoRadius 밖의 지리 필터를 만듭니다.

- **매개변수:**
    **other** ([GeoRadius](#georadius)): 필터링할 지리적 사양입니다.
- **반환 타입:**
    [FilterExpression](#filterexpression)

```python
from redisvl.query.filter import Geo, GeoRadius

f = Geo("location") != GeoRadius(-122.4194, 37.7749, 1, unit="m")
```

#### `__str__()`

Geo 필터의 Redis 쿼리 문자열을 반환합니다.

- **반환 타입:**
    str

## GeoRadius

### `class GeoRadius(longitude, latitude, radius=1, unit='km')`

GeoRadius는 지리적 반경을 나타내는 GeoSpec입니다.

GeoRadius 사양(GeoSpec)을 만듭니다.

- **매개변수:**

    - **longitude** (*float*): 반경 중심의 경도(도 단위)로, -180에서 180까지입니다.
    - **latitude** (*float*): 반경 중심의 위도(도 단위)로, -90에서 90까지입니다.
    - **radius** (*float* *,* *optional*): `unit` 단위의 원 반경으로, 0보다 커야 합니다.
        소수 반경은 주어진 그대로 전송되므로, 단위가 "km"인 0.5는 0.5킬로미터입니다. 기본값은 1입니다.
    - **unit** (*str* *,* *optional*): 반경의 단위입니다. 기본값은 "km"입니다.

- **예외:**

    - **TypeError**: 좌표나 반경이 `int`, `float` 또는 다른 `numbers.Real`이 아닌 경우입니다.
        numpy 스칼라는 해당하지만 `Decimal`과 `str`은 해당하지 않습니다.
    - **ValueError**: 좌표가 NaN이거나, 무한대이거나, 범위를 벗어난 경우, 반경이 NaN이거나, 무한대이거나,
        0보다 크지 않은 경우, 또는 단위가 "m", "km", "mi", "ft" 중 하나를 나타내는 문자열이 아닌 경우입니다.

#### `__init__(longitude, latitude, radius=1, unit='km')`

GeoRadius 사양(GeoSpec)을 만듭니다.

- **매개변수:**

    - **longitude** (*float*): 반경 중심의 경도(도 단위)로, -180에서 180까지입니다.
    - **latitude** (*float*): 반경 중심의 위도(도 단위)로, -90에서 90까지입니다.
    - **radius** (*float* *,* *optional*): `unit` 단위의 원 반경으로, 0보다 커야 합니다.
        소수 반경은 주어진 그대로 전송되므로, 단위가 "km"인 0.5는 0.5킬로미터입니다. 기본값은 1입니다.
    - **unit** (*str* *,* *optional*): 반경의 단위입니다. 기본값은 "km"입니다.

- **예외:**

    - **TypeError**: 좌표나 반경이 `int`, `float` 또는 다른 `numbers.Real`이 아닌 경우입니다.
        numpy 스칼라는 해당하지만 `Decimal`과 `str`은 해당하지 않습니다.
    - **ValueError**: 좌표가 NaN이거나, 무한대이거나, 범위를 벗어난 경우, 반경이 NaN이거나, 무한대이거나,
        0보다 크지 않은 경우, 또는 단위가 "m", "km", "mi", "ft" 중 하나를 나타내는 문자열이 아닌 경우입니다.

## Timestamp

### `class Timestamp(field)`

Redis의 날짜/시간 필드를 쿼리하기 위한 타임스탬프 필터입니다.

이 필터는 다음을 포함한 다양한 날짜 및 시간 형식을 처리할 수 있습니다.

- datetime 객체(시간대 있음 또는 없음)
- date 객체
- ISO-8601 형식의 문자열
- Unix 타임스탬프(정수 또는 부동소수점)

모든 타임스탬프는 일관성을 위해 UTC 기준 Unix 타임스탬프로 변환됩니다. 시간이 없는 날짜 값과 날짜만 있는 ISO 문자열은 호스트의 현지 날짜가 아니라 UTC 날짜를 기준으로 하며, 시간대가 없는 datetime은 UTC로 읽습니다.

- **매개변수:**
    **field** (*str*)

#### `__eq__(other)`

지정된 값과 같은 타임스탬프를 필터링합니다. date 객체(시간 없음)의 경우 00:00:00부터 23:59:59.999999 UTC까지 UTC 날짜 전체와 일치합니다.

- **매개변수:**
    **other** (*datetime* *|* *date* *|* *str* *|* *int* *|* *float*): datetime, date, ISO 문자열 또는 Unix 타임스탬프
- **반환값:**
    메서드 체이닝을 위한 필터 객체
- **반환 타입:**
    self

#### `__ge__(other)`

지정된 값보다 크거나 같은 타임스탬프를 필터링합니다.

시간이 없는 날짜(또는 날짜만 있는 ISO 문자열)의 경우 해당 UTC 날짜의 *시작*부터라는 의미이므로 그날 자체는 포함됩니다.

- **매개변수:**
    **other**: datetime, date, ISO 문자열 또는 Unix 타임스탬프
- **반환값:**
    메서드 체이닝을 위한 필터 객체
- **반환 타입:**
    self

#### `__gt__(other)`

지정된 값보다 큰 타임스탬프를 필터링합니다.

시간이 없는 날짜(또는 날짜만 있는 ISO 문자열)의 경우 해당 UTC 날짜의 *끝* 이후를 의미하므로 그날 자체는 제외됩니다.

- **매개변수:**
    **other**: datetime, date, ISO 문자열 또는 Unix 타임스탬프
- **반환값:**
    메서드 체이닝을 위한 필터 객체
- **반환 타입:**
    self

#### `__le__(other)`

지정된 값보다 작거나 같은 타임스탬프를 필터링합니다.

시간이 없는 날짜(또는 날짜만 있는 ISO 문자열)의 경우 해당 UTC 날짜의 *끝*까지라는 의미이므로 그날 자체는 포함됩니다.

- **매개변수:**
    **other**: datetime, date, ISO 문자열 또는 Unix 타임스탬프
- **반환값:**
    메서드 체이닝을 위한 필터 객체
- **반환 타입:**
    self

#### `__lt__(other)`

지정된 값보다 작은 타임스탬프를 필터링합니다.

시간이 없는 날짜(또는 날짜만 있는 ISO 문자열)의 경우 해당 UTC 날짜의 *시작* 이전을 의미하므로 그날 자체는 제외됩니다.

- **매개변수:**
    **other**: datetime, date, ISO 문자열 또는 Unix 타임스탬프
- **반환값:**
    메서드 체이닝을 위한 필터 객체
- **반환 타입:**
    self

#### `__ne__(other)`

지정된 값과 같지 않은 타임스탬프를 필터링합니다. date 객체(시간 없음)의 경우 00:00:00부터 23:59:59.999999 UTC까지 UTC 날짜 전체를 제외합니다.

- **매개변수:**
    **other** (*datetime* *|* *date* *|* *str* *|* *int* *|* *float*): datetime, date, ISO 문자열 또는 Unix 타임스탬프
- **반환값:**
    메서드 체이닝을 위한 필터 객체
- **반환 타입:**
    self

#### `between(start, end, inclusive='both')`

start와 end 사이(양 끝 포함)의 타임스탬프를 필터링합니다.

시간이 없는 날짜(및 날짜만 있는 ISO 문자열)는 UTC 날짜 전체에 걸칩니다. start는 해당 날짜의 00:00:00을, end는 해당 날짜의 23:59:59.999999를 기준으로 하므로 양 끝 날짜가 모두 온전히 포함됩니다.

- **매개변수:**

    - **start**: datetime, date, ISO 문자열 또는 Unix 타임스탬프
    - **end**: datetime, date, ISO 문자열 또는 Unix 타임스탬프
    - **inclusive** (*str*): 포함할 끝점입니다. "both"(기본값), "left", "right", "neither" 중 하나입니다.

- **반환값:**
    메서드 체이닝을 위한 필터 객체
- **반환 타입:**
    self
