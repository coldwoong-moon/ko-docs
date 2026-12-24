<!-- 원문: https://docs.pydantic.dev/2.14/api/pydantic_extra_types_routing_numbers/ | Pydantic 2.14.4 | 라이선스: MIT | 번역 상태: 완료 -->

# 라우팅 번호

<a id="pydantic_extra_types.routing_number"></a>

`pydantic_extra_types.routing_number` 모듈은 [`ABARoutingNumber`](#pydantic_extra_types.routing_number.ABARoutingNumber) 데이터 타입을 제공합니다.

## `ABARoutingNumber` {#pydantic_extra_types.routing_number.ABARoutingNumber}

```python
ABARoutingNumber(routing_number: str)
```

기반 클래스: `str`

`ABARoutingNumber` 데이터 타입은 ABA 라우팅 번호(routing transit number)를 나타내는 9자리 문자열입니다.

라우팅 번호를 검증하는 데 사용되는 알고리즘은 Wikipedia의 [ABA routing transit number](https://en.wikipedia.org/wiki/ABA_routing_transit_number#Check_digit) 문서에 설명되어 있습니다.

```py
from pydantic import BaseModel

from pydantic_extra_types.routing_number import ABARoutingNumber

class BankAccount(BaseModel):
    routing_number: ABARoutingNumber

account = BankAccount(routing_number='122105155')
print(account)
# > routing_number='122105155'
```

소스 코드: [`pydantic_extra_types/routing_number.py`](https://github.com/pydantic/pydantic-extra-types/blob/v2.10.6/pydantic_extra_types/routing_number.py#L41-L43)
