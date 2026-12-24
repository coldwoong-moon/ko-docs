<!-- 원문: https://docs.pydantic.dev/2.14/examples/requests/ | Pydantic 2.14.4 | 라이선스: MIT | 번역 상태: 완료 -->

Pydantic 모델은 요청과 응답의 데이터를 검증하고 직렬화하는 훌륭한 방법입니다.
Pydantic은 FastAPI, Django, Flask, HTTPX 같은 많은 웹 프레임워크와 라이브러리에서 중요한 역할을 합니다.

## `httpx` 요청

[`httpx`](https://www.python-httpx.org/)는 동기 및 비동기 API를 갖춘 Python 3용 HTTP 클라이언트입니다.
아래 예제에서는 [JSONPlaceholder API](https://jsonplaceholder.typicode.com/)를 쿼리하여 사용자의 데이터를 가져오고 Pydantic 모델로 검증합니다.

```python {test="skip"}
import httpx

from pydantic import BaseModel, EmailStr


class User(BaseModel):
    id: int
    name: str
    email: EmailStr


url = 'https://jsonplaceholder.typicode.com/users/1'

response = httpx.get(url)
response.raise_for_status()

user = User.model_validate(response.json())
print(repr(user))
#> User(id=1, name='Leanne Graham', email='Sincere@april.biz')
```

Pydantic의 [`TypeAdapter`](https://docs.pydantic.dev/2.14/api/type_adapter/#pydantic.type_adapter.TypeAdapter) 도구는 HTTP 요청을 다룰 때 매우 유용한 경우가
많습니다. 사용자 목록을 검증하는 비슷한 예제를 살펴보세요:

```python {test="skip"}
from pprint import pprint

import httpx

from pydantic import BaseModel, EmailStr, TypeAdapter


class User(BaseModel):
    id: int
    name: str
    email: EmailStr


url = 'https://jsonplaceholder.typicode.com/users/'  # (1)!

response = httpx.get(url)
response.raise_for_status()

users_list_adapter = TypeAdapter(list[User])

users = users_list_adapter.validate_python(response.json())
pprint([u.name for u in users])
"""
['Leanne Graham',
 'Ervin Howell',
 'Clementine Bauch',
 'Patricia Lebsack',
 'Chelsey Dietrich',
 'Mrs. Dennis Schulist',
 'Kurtis Weissnat',
 'Nicholas Runolfsdottir V',
 'Glenna Reichert',
 'Clementina DuBuque']
"""
```

1. 여기서는 사용자 목록을 가져오기 위해 `/users/` 엔드포인트를 쿼리한다는 점에 유의하세요.

이와 같이 응답을 검증할 때 [`ValidationError`](https://docs.pydantic.dev/2.14/api/pydantic_core/#pydantic_core.ValidationError)는 의존하는 API의 응답 형식이
변경되었다는 첫 번째 신호인 경우가 많습니다. 그 시점에 유용한 질문은 *응답에 실제로 무엇이 들어 있었는가*와
*이것이 언제 시작되었는가*입니다.
[Logfire로 실패한 검증을 기록](../errors/troubleshooting.md)하면 각 실패가 구조화된 에러 및 거부된 값과 함께
저장되므로 두 질문 모두에 답할 수 있습니다.

<!-- TODO: httpx, flask, Django rest framework, FastAPI -->
