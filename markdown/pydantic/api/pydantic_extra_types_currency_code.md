<!-- 원문: https://docs.pydantic.dev/2.14/api/pydantic_extra_types_currency_code/ | Pydantic 2.14.4 | 라이선스: MIT | 번역 상태: 완료 -->

# 통화

<a id="pydantic_extra_types.currency_code"></a>

[ISO4217](https://en.wikipedia.org/wiki/ISO_4217)을 기반으로 하는 통화 정의입니다.

## `ISO4217` {#pydantic_extra_types.currency_code.ISO4217}

기반 클래스: `str`

ISO4217은 [ISO 4217](https://en.wikipedia.org/wiki/ISO_4217) 형식의 통화를 파싱합니다.

```py
from pydantic import BaseModel

from pydantic_extra_types.currency_code import ISO4217

class Currency(BaseModel):
    alpha_3: ISO4217

currency = Currency(alpha_3='AED')
print(currency)
# > alpha_3='AED'
```

## `Currency` {#pydantic_extra_types.currency_code.Currency}

기반 클래스: `str`

Currency는 [ISO 4217](https://en.wikipedia.org/wiki/ISO_4217) 형식 중 통화에 해당하는 부분 집합을 파싱합니다. 채권, 테스트 코드, 귀금속은 제외됩니다.
    ```py
    from pydantic import BaseModel

    from pydantic_extra_types.currency_code import Currency

    class currency(BaseModel):
        alpha_3: Currency

    cur = currency(alpha_3='AED')
    print(cur)
    # > alpha_3='AED'
    ```
