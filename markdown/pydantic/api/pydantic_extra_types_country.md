<!-- 원문: https://docs.pydantic.dev/2.14/api/pydantic_extra_types_country/ | Pydantic 2.14.4 | 라이선스: MIT | 번역 상태: 완료 -->

# 국가

<a id="pydantic_extra_types.country"></a>

[ISO 3166](https://en.wikipedia.org/wiki/List_of_ISO_3166_country_codes)을 기반으로 하는 국가 정의입니다.

## `CountryAlpha2` {#pydantic_extra_types.country.CountryAlpha2}

기반 클래스: `str`

CountryAlpha2는 [ISO 3166-1 alpha-2](https://en.wikipedia.org/wiki/ISO_3166-1_alpha-2) 형식의 국가 코드를 파싱합니다.

```py
from pydantic import BaseModel

from pydantic_extra_types.country import CountryAlpha2

class Product(BaseModel):
    made_in: CountryAlpha2

product = Product(made_in='ES')
print(product)
# > made_in='ES'
```

### `alpha3` {#pydantic_extra_types.country.CountryAlpha2.alpha3}

`property`

```python
alpha3: str
```

[ISO 3166-1 alpha-3](https://en.wikipedia.org/wiki/ISO_3166-1_alpha-3) 형식의 국가 코드입니다.

### `numeric_code` {#pydantic_extra_types.country.CountryAlpha2.numeric_code}

`property`

```python
numeric_code: str
```

[ISO 3166-1 numeric](https://en.wikipedia.org/wiki/ISO_3166-1_numeric) 형식의 국가 코드입니다.

### `short_name` {#pydantic_extra_types.country.CountryAlpha2.short_name}

`property`

```python
short_name: str
```

국가의 약식 이름입니다.

## `CountryAlpha3` {#pydantic_extra_types.country.CountryAlpha3}

기반 클래스: `str`

CountryAlpha3는 [ISO 3166-1 alpha-3](https://en.wikipedia.org/wiki/ISO_3166-1_alpha-3) 형식의 국가 코드를 파싱합니다.

```py
from pydantic import BaseModel

from pydantic_extra_types.country import CountryAlpha3

class Product(BaseModel):
    made_in: CountryAlpha3

product = Product(made_in='USA')
print(product)
# > made_in='USA'
```

### `alpha2` {#pydantic_extra_types.country.CountryAlpha3.alpha2}

`property`

```python
alpha2: str
```

[ISO 3166-1 alpha-2](https://en.wikipedia.org/wiki/ISO_3166-1_alpha-2) 형식의 국가 코드입니다.

### `numeric_code` {#pydantic_extra_types.country.CountryAlpha3.numeric_code}

`property`

```python
numeric_code: str
```

[ISO 3166-1 numeric](https://en.wikipedia.org/wiki/ISO_3166-1_numeric) 형식의 국가 코드입니다.

### `short_name` {#pydantic_extra_types.country.CountryAlpha3.short_name}

`property`

```python
short_name: str
```

국가의 약식 이름입니다.

## `CountryNumericCode` {#pydantic_extra_types.country.CountryNumericCode}

기반 클래스: `str`

CountryNumericCode는 [ISO 3166-1 numeric](https://en.wikipedia.org/wiki/ISO_3166-1_numeric) 형식의 국가 코드를 파싱합니다.

```py
from pydantic import BaseModel

from pydantic_extra_types.country import CountryNumericCode

class Product(BaseModel):
    made_in: CountryNumericCode

product = Product(made_in='840')
print(product)
# > made_in='840'
```

### `alpha2` {#pydantic_extra_types.country.CountryNumericCode.alpha2}

`property`

```python
alpha2: str
```

[ISO 3166-1 alpha-2](https://en.wikipedia.org/wiki/ISO_3166-1_alpha-2) 형식의 국가 코드입니다.

### `alpha3` {#pydantic_extra_types.country.CountryNumericCode.alpha3}

`property`

```python
alpha3: str
```

[ISO 3166-1 alpha-3](https://en.wikipedia.org/wiki/ISO_3166-1_alpha-3) 형식의 국가 코드입니다.

### `short_name` {#pydantic_extra_types.country.CountryNumericCode.short_name}

`property`

```python
short_name: str
```

국가의 약식 이름입니다.

## `CountryShortName` {#pydantic_extra_types.country.CountryShortName}

기반 클래스: `str`

CountryShortName은 약식 이름 형식의 국가 코드를 파싱합니다.

```py
from pydantic import BaseModel

from pydantic_extra_types.country import CountryShortName

class Product(BaseModel):
    made_in: CountryShortName

product = Product(made_in='United States')
print(product)
# > made_in='United States'
```

### `alpha2` {#pydantic_extra_types.country.CountryShortName.alpha2}

`property`

```python
alpha2: str
```

[ISO 3166-1 alpha-2](https://en.wikipedia.org/wiki/ISO_3166-1_alpha-2) 형식의 국가 코드입니다.

### `alpha3` {#pydantic_extra_types.country.CountryShortName.alpha3}

`property`

```python
alpha3: str
```

[ISO 3166-1 alpha-3](https://en.wikipedia.org/wiki/ISO_3166-1_alpha-3) 형식의 국가 코드입니다.

### `numeric_code` {#pydantic_extra_types.country.CountryShortName.numeric_code}

`property`

```python
numeric_code: str
```

[ISO 3166-1 numeric](https://en.wikipedia.org/wiki/ISO_3166-1_numeric) 형식의 국가 코드입니다.
