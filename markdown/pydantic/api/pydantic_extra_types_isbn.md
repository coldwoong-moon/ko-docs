<!-- 원문: https://docs.pydantic.dev/2.14/api/pydantic_extra_types_isbn/ | Pydantic 2.14.4 | 라이선스: MIT | 번역 상태: 완료 -->

# ISBN

<a id="pydantic_extra_types.isbn"></a>

`pydantic_extra_types.isbn` 모듈은 ISBN을 받아 검증하는 기능을 제공합니다.

ISBN(International Standard Book Number, 국제 표준 도서 번호)은 고유하도록 만들어진 상업용 도서 숫자 식별자입니다. 이 모듈은 Pydantic 모델을 위한 ISBN 타입을 제공합니다.

## `ISBN` {#pydantic_extra_types.isbn.ISBN}

기반 클래스: `str`

ISBN을 나타내며 변환, 검증, 직렬화를 위한 메서드를 제공합니다.

```py
from pydantic import BaseModel

from pydantic_extra_types.isbn import ISBN

class Book(BaseModel):
    isbn: ISBN

book = Book(isbn='8537809667')
print(book)
# > isbn='9788537809662'
```

### `validate_isbn_format` {#pydantic_extra_types.isbn.ISBN.validate_isbn_format}

`staticmethod`

```python
validate_isbn_format(value: str) -> None
```

제공된 str 값이 ISBN 형식인지 검증합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `value` | `str` | 10자리 또는 13자리 ISBN을 나타내는 str 값입니다. | *필수* |

**예외:**

| 타입 | 설명 |
| --- | --- |
| `PydanticCustomError` | ISBN이 유효하지 않은 경우입니다. |

소스 코드: [`pydantic_extra_types/isbn.py`](https://github.com/pydantic/pydantic-extra-types/blob/v2.10.6/pydantic_extra_types/isbn.py#L100-L129)

### `convert_isbn10_to_isbn13` {#pydantic_extra_types.isbn.ISBN.convert_isbn10_to_isbn13}

`staticmethod`

```python
convert_isbn10_to_isbn13(value: str) -> str
```

ISBN-10을 ISBN-13으로 변환합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `value` | `str` | 변환할 ISBN-10 값입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `str` | 변환된 ISBN이며, 변환이 필요하지 않으면 원래 값입니다. |

소스 코드: [`pydantic_extra_types/isbn.py`](https://github.com/pydantic/pydantic-extra-types/blob/v2.10.6/pydantic_extra_types/isbn.py#L131-L146)

## `isbn10_digit_calc` {#pydantic_extra_types.isbn.isbn10_digit_calc}

```python
isbn10_digit_calc(isbn: str) -> str
```

제공된 str 값에서 ISBN-10 검사 숫자를 계산합니다. 검증 알고리즘에 대한 자세한 내용은 [Wikipedia](https://en.wikipedia.org/wiki/ISBN#Check_digits)에 있습니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `isbn` | `str` | 10자리 ISBN을 나타내는 str 값입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `str` | 계산된 ISBN-10 값의 마지막 숫자입니다. |

소스 코드: [`pydantic_extra_types/isbn.py`](https://github.com/pydantic/pydantic-extra-types/blob/v2.10.6/pydantic_extra_types/isbn.py#L15-L27)

## `isbn13_digit_calc` {#pydantic_extra_types.isbn.isbn13_digit_calc}

```python
isbn13_digit_calc(isbn: str) -> str
```

제공된 str 값에서 ISBN-13의 마지막 숫자를 계산합니다. 검증 알고리즘에 대한 자세한 내용은 [Wikipedia](https://en.wikipedia.org/wiki/ISBN#Check_digits)에 있습니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `isbn` | `str` | 13자리 ISBN을 나타내는 str 값입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `str` | 계산된 ISBN-13 값의 마지막 숫자입니다. |

소스 코드: [`pydantic_extra_types/isbn.py`](https://github.com/pydantic/pydantic-extra-types/blob/v2.10.6/pydantic_extra_types/isbn.py#L30-L43)
