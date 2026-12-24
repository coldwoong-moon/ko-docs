<!-- 원문: https://docs.pydantic.dev/2.14/api/pydantic_extra_types_color/ | Pydantic 2.14.4 | 라이선스: MIT | 번역 상태: 완료 -->

# 색상

<a id="pydantic_extra_types.color"></a>

색상 정의는 CSS3의 [CSS Color Module Level 3](http://www.w3.org/TR/css3-color/#svg-color) 명세를 따릅니다.

일부 색상은 같은 색을 가리키는 이름이 여러 개입니다. 예를 들어 `grey`와 `gray`, `aqua`와 `cyan`이 그렇습니다.

이러한 경우 알파벳순으로 정렬했을 때 *마지막* 색상이 우선합니다. 예를 들어 "cyan"이 "aqua" 뒤에 오므로 `Color((0, 255, 255)).as_named() == 'cyan'`입니다.

## `RGBA` {#pydantic_extra_types.color.RGBA}

```python
RGBA(r: float, g: float, b: float, alpha: float | None)
```

색상의 표현으로, 내부에서만 사용됩니다.

소스 코드: [`pydantic_extra_types/color.py`](https://github.com/pydantic/pydantic-extra-types/blob/v2.10.6/pydantic_extra_types/color.py#L32-L38)

## `Color` {#pydantic_extra_types.color.Color}

```python
Color(value: ColorType)
```

기반 클래스: `_repr.Representation`

색상을 나타냅니다.

소스 코드: [`pydantic_extra_types/color.py`](https://github.com/pydantic/pydantic-extra-types/blob/v2.10.6/pydantic_extra_types/color.py#L71-L88)

### `original` {#pydantic_extra_types.color.Color.original}

```python
original() -> ColorType
```

`Color`에 전달된 원래 값입니다.

소스 코드: [`pydantic_extra_types/color.py`](https://github.com/pydantic/pydantic-extra-types/blob/v2.10.6/pydantic_extra_types/color.py#L98-L100)

### `as_named` {#pydantic_extra_types.color.Color.as_named}

```python
as_named(*, fallback: bool = False) -> str
```

`COLORS_BY_VALUE` 딕셔너리에서 색상을 찾을 수 있으면 색상의 이름을 반환하고, 그렇지 않으면 색상의 16진수 표현을 반환하거나 `ValueError`를 발생시킵니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `fallback` | `bool` | True이면 이름 있는 색상을 찾지 못했을 때 ValueError를 발생시키는 대신 색상의 16진수 표현을 반환합니다. | `False` |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `str` | 색상의 이름 또는 색상의 16진수 표현입니다. |

**예외:**

| 타입 | 설명 |
| --- | --- |
| `ValueError` | 이름 있는 색상을 찾지 못했고 fallback이 `False`인 경우입니다. |

소스 코드: [`pydantic_extra_types/color.py`](https://github.com/pydantic/pydantic-extra-types/blob/v2.10.6/pydantic_extra_types/color.py#L102-L126)

### `as_hex` {#pydantic_extra_types.color.Color.as_hex}

```python
as_hex(format: Literal['short', 'long'] = 'short') -> str
```

색상의 16진수 표현을 반환합니다.

색상을 나타내는 16진수 문자열은 색상의 "짧은" 표현이 가능한지, 알파 채널이 있는지에 따라 3, 4, 6 또는 8자가 될 수 있습니다.

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `str` | 색상의 16진수 표현입니다. |

소스 코드: [`pydantic_extra_types/color.py`](https://github.com/pydantic/pydantic-extra-types/blob/v2.10.6/pydantic_extra_types/color.py#L128-L144)

### `as_rgb` {#pydantic_extra_types.color.Color.as_rgb}

```python
as_rgb() -> str
```

`rgb(<r>, <g>, <b>)` 또는 `rgba(<r>, <g>, <b>, <a>)` 문자열로 나타낸 색상입니다.

소스 코드: [`pydantic_extra_types/color.py`](https://github.com/pydantic/pydantic-extra-types/blob/v2.10.6/pydantic_extra_types/color.py#L146-L154)

### `as_rgb_tuple` {#pydantic_extra_types.color.Color.as_rgb_tuple}

```python
as_rgb_tuple(*, alpha: bool | None = None) -> ColorTuple
```

색상을 RGB 또는 RGBA 튜플로 반환합니다.

**매개변수:**

- **`alpha`** (`bool | None`) (기본값: `None`)

    알파 채널을 포함할지 여부입니다. 이 입력에는 세 가지 옵션이 있습니다.

    - `None`(기본값): 알파가 설정된 경우에만 포함합니다. (예: `None`이 아닌 경우)
    - `True`: 항상 알파를 포함합니다.
    - `False`: 항상 알파를 생략합니다.

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `ColorTuple` | 0에서 255 범위의 빨강, 초록, 파랑 채널 값을 담은 튜플입니다. 알파가 포함되면 그 범위는 0에서 1입니다. |

소스 코드: [`pydantic_extra_types/color.py`](https://github.com/pydantic/pydantic-extra-types/blob/v2.10.6/pydantic_extra_types/color.py#L156-L174)

### `as_hsl` {#pydantic_extra_types.color.Color.as_hsl}

```python
as_hsl() -> str
```

`hsl(<h>, <s>, <l>)` 또는 `hsl(<h>, <s>, <l>, <a>)` 문자열로 나타낸 색상입니다.

소스 코드: [`pydantic_extra_types/color.py`](https://github.com/pydantic/pydantic-extra-types/blob/v2.10.6/pydantic_extra_types/color.py#L176-L183)

### `as_hsl_tuple` {#pydantic_extra_types.color.Color.as_hsl_tuple}

```python
as_hsl_tuple(*, alpha: bool | None = None) -> HslColorTuple
```

색상을 HSL 또는 HSLA 튜플로 반환합니다.

**매개변수:**

- **`alpha`** (`bool | None`) (기본값: `None`)

    알파 채널을 포함할지 여부입니다.

    - `None`(기본값): 알파 채널이 설정된 경우에만 포함합니다(예: `None`이 아닌 경우).
    - `True`: 항상 알파를 포함합니다.
    - `False`: 항상 알파를 생략합니다.

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `HslColorTuple` | 색조, 채도, 명도, 알파(포함된 경우)의 튜플로 나타낸 색상입니다. 모든 요소의 범위는 0에서 1입니다. |

!!! note "Note"
    이것은 HTML과 대부분의 다른 곳에서 사용하는 HSL이며, Python의 `colorsys`에서 사용하는 HLS가 아닙니다.

소스 코드: [`pydantic_extra_types/color.py`](https://github.com/pydantic/pydantic-extra-types/blob/v2.10.6/pydantic_extra_types/color.py#L185-L208)

## `parse_tuple` {#pydantic_extra_types.color.parse_tuple}

```python
parse_tuple(value: tuple[Any, ...]) -> RGBA
```

튜플 또는 리스트를 파싱하여 RGBA 값을 가져옵니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `value` | `tuple[Any, ...]` | 튜플 또는 리스트입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `RGBA` | 입력 튜플에서 파싱한 `RGBA` 튜플입니다. |

**예외:**

| 타입 | 설명 |
| --- | --- |
| `PydanticCustomError` | 튜플이 유효하지 않은 경우입니다. |

소스 코드: [`pydantic_extra_types/color.py`](https://github.com/pydantic/pydantic-extra-types/blob/v2.10.6/pydantic_extra_types/color.py#L238-L257)

## `parse_str` {#pydantic_extra_types.color.parse_str}

```python
parse_str(value: str) -> RGBA
```

색상을 나타내는 문자열을 RGBA 튜플로 파싱합니다.

입력 문자열에 사용할 수 있는 형식은 다음과 같습니다.

* 이름 있는 색상, `COLORS_BY_NAME` 참고
* 짧은 16진수 예: `<prefix>fff`(접두사는 `#`, `0x`이거나 없을 수 있음)
* 긴 16진수 예: `<prefix>ffffff`(접두사는 `#`, `0x`이거나 없을 수 있음)
* `rgb(<r>, <g>, <b>)`
* `rgba(<r>, <g>, <b>, <a>)`
* `transparent`

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `value` | `str` | 색상을 나타내는 문자열입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `RGBA` | 입력 문자열에서 파싱한 `RGBA` 튜플입니다. |

**예외:**

| 타입 | 설명 |
| --- | --- |
| `ValueError` | 입력 문자열을 RGBA 튜플로 파싱할 수 없는 경우입니다. |

소스 코드: [`pydantic_extra_types/color.py`](https://github.com/pydantic/pydantic-extra-types/blob/v2.10.6/pydantic_extra_types/color.py#L260-L314)

## `ints_to_rgba` {#pydantic_extra_types.color.ints_to_rgba}

```python
ints_to_rgba(
    r: int | str,
    g: int | str,
    b: int | str,
    alpha: float | None = None,
) -> RGBA
```

RGB 색상의 정수 또는 문자열 값과 선택적인 알파 값을 `RGBA` 객체로 변환합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `r` | `int \| str` | 빨간색 값을 나타내는 정수 또는 문자열입니다. | *필수* |
| `g` | `int \| str` | 초록색 값을 나타내는 정수 또는 문자열입니다. | *필수* |
| `b` | `int \| str` | 파란색 값을 나타내는 정수 또는 문자열입니다. | *필수* |
| `alpha` | `float \| None` | 알파 값을 나타내는 float입니다. 기본값은 None입니다. | `None` |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `RGBA` | 해당 색상 및 알파 값을 가진 `RGBA` 클래스의 인스턴스입니다. |

소스 코드: [`pydantic_extra_types/color.py`](https://github.com/pydantic/pydantic-extra-types/blob/v2.10.6/pydantic_extra_types/color.py#L317-L339)

## `parse_color_value` {#pydantic_extra_types.color.parse_color_value}

```python
parse_color_value(value: int | str, max_val: int = 255) -> float
```

제공된 색상 값을 파싱하여 0과 1 사이의 숫자를 반환합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `value` | `int \| str` | 정수 또는 문자열 색상 값입니다. | *필수* |
| `max_val` | `int` | 최대 범위 값입니다. 기본값은 255입니다. | `255` |

**예외:**

| 타입 | 설명 |
| --- | --- |
| `PydanticCustomError` | 값이 유효한 색상이 아닌 경우입니다. |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `float` | 0과 1 사이의 숫자입니다. |

소스 코드: [`pydantic_extra_types/color.py`](https://github.com/pydantic/pydantic-extra-types/blob/v2.10.6/pydantic_extra_types/color.py#L342-L369)

## `parse_float_alpha` {#pydantic_extra_types.color.parse_float_alpha}

```python
parse_float_alpha(value: None | str | float | int) -> float | None
```

알파 값을 파싱하면서 0에서 1 범위의 유효한 float인지 확인합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `value` | `None \| str \| float \| int` | 파싱할 입력 값입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `float \| None` | float로 파싱한 값이며, 값이 None이거나 1과 같으면 `None`입니다. |

**예외:**

| 타입 | 설명 |
| --- | --- |
| `PydanticCustomError` | 입력 값을 예상 범위의 float로 파싱할 수 없는 경우입니다. |

소스 코드: [`pydantic_extra_types/color.py`](https://github.com/pydantic/pydantic-extra-types/blob/v2.10.6/pydantic_extra_types/color.py#L372-L405)

## `parse_hsl` {#pydantic_extra_types.color.parse_hsl}

```python
parse_hsl(
    h: str,
    h_units: str,
    sat: str,
    light: str,
    alpha: float | None = None,
) -> RGBA
```

원시 색조, 채도, 명도, 알파 값을 파싱하여 RGBA로 변환합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `h` | `str` | 색조 값입니다. | *필수* |
| `h_units` | `str` | 색조 값의 단위입니다. | *필수* |
| `sat` | `str` | 채도 값입니다. | *필수* |
| `light` | `str` | 명도 값입니다. | *필수* |
| `alpha` | `float \| None` | 알파 값입니다. | `None` |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `RGBA` | `RGBA`의 인스턴스입니다. |

소스 코드: [`pydantic_extra_types/color.py`](https://github.com/pydantic/pydantic-extra-types/blob/v2.10.6/pydantic_extra_types/color.py#L408-L433)

## `float_to_255` {#pydantic_extra_types.color.float_to_255}

```python
float_to_255(c: float) -> int
```

0과 1 사이(양 끝 포함)의 float 값을 0과 255 사이(양 끝 포함)의 정수로 변환합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `c` | `float` | 변환할 float 값입니다. 0과 1 사이(양 끝 포함)여야 합니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `int` | 주어진 float 값에 해당하는, 가장 가까운 정수로 반올림한 값입니다. |

소스 코드: [`pydantic_extra_types/color.py`](https://github.com/pydantic/pydantic-extra-types/blob/v2.10.6/pydantic_extra_types/color.py#L436-L445)
