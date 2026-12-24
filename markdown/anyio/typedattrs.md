<!-- 원문: https://anyio.readthedocs.io/en/stable/typedattrs.html | AnyIO 4.16.0 | 라이선스: MIT | 번역 상태: 완료 -->

# 타입이 지정된 어트리뷰트 사용하기

AnyIO에서는 스트림과 리스너를 서로 겹쳐 쌓아 추가 기능을 제공할 수 있습니다. 그러나 아래쪽 계층 중 하나에서 정보를 조회하려면, 찾고 있는 것을 발견하기 위해 전체 체인을 순회해야 할 수 있으며, 이는 매우 불편합니다. 이를 해결하기 위해 AnyIO에는 고유한 키로 특정 어트리뷰트를 찾을 수 있는 *타입이 지정된 어트리뷰트(typed attributes)* 시스템이 있습니다. 스트림이나 리스너 래퍼에 찾고 있는 어트리뷰트가 없으면 감싸인 인스턴스에서 이를 조회하고, 그 래퍼는 다시 자신이 감싼 인스턴스에서 조회하는 식으로, 어트리뷰트를 찾거나 체인의 끝에 도달할 때까지 계속합니다. 이를 통해 래퍼는 필요할 때 감싸인 객체의 어트리뷰트를 재정의할 수도 있습니다.

일반적인 사용 사례는 스트림이 [`SocketStream`](api.md#anyio.abc.SocketStream "anyio.abc.SocketStream")이거나 [`TLSStream`](api.md#anyio.streams.tls.TLSStream "anyio.streams.tls.TLSStream")일 수 있을 때 TCP 연결의 원격 측 IP 주소를 찾는 것입니다. 원격 주소를 얻으려면 스트림의 [`extra()`](api.md#anyio.TypedAttributeProvider.extra "anyio.TypedAttributeProvider.extra") 메서드를 호출하고 [`SocketAttribute.remote_address`](api.md#anyio.abc.SocketAttribute.remote_address "anyio.abc.SocketAttribute.remote_address")를 인자로 전달합니다:

```python
from anyio import connect_tcp
from anyio.abc import SocketAttribute, SocketStream
from anyio.streams.tls import TLSStream

async def connect(host: str, port: int, tls: bool) -> None:
    stream: SocketStream | TLSStream
    if tls:
        stream = await connect_tcp(host, port, tls=True)
    else:
        stream = await connect_tcp(host, port, tls=False)

    print("Connected to", stream.extra(SocketAttribute.remote_address))
```

각 타입 지정 어트리뷰트 제공자 클래스는 자체적으로 제공하는 어트리뷰트 집합을 문서화해야 합니다.

## 자신만의 타입 지정 어트리뷰트 정의하기

관례상 타입이 지정된 어트리뷰트는 같은 범주의 다른 어트리뷰트와 함께 컨테이너 클래스에 저장됩니다:

```python
from anyio import TypedAttributeSet, typed_attribute

class MyTypedAttribute(TypedAttributeSet):
    string_valued_attribute: str = typed_attribute()
    some_float_attribute: float = typed_attribute()
```

이러한 어트리뷰트에 값을 제공하려면, 클래스에 [`extra_attributes()`](api.md#anyio.TypedAttributeProvider.extra_attributes "anyio.TypedAttributeProvider.extra_attributes") 프로퍼티를 구현하세요:

```python
from collections.abc import Callable, Mapping
from typing import Any

from anyio import TypedAttributeProvider

class MyAttributeProvider(TypedAttributeProvider):
    @property
    def extra_attributes(self) -> Mapping[Any, Callable[[], Any]]:
        return {
            MyTypedAttribute.string_valued_attribute: lambda: 'my attribute value',
            MyTypedAttribute.some_float_attribute: lambda: 6.492
        }
```

클래스가 다른 타입 지정 어트리뷰트 제공자를 상속한다면, 반환 값에 그 어트리뷰트를 반드시 포함하세요:

```python
class AnotherAttributeProvider(MyAttributeProvider):
    @property
    def extra_attributes(self) -> Mapping[Any, Callable[[], Any]]:
        return {
            **super().extra_attributes,
            MyTypedAttribute.string_valued_attribute: lambda: 'overridden attribute value'
        }
```
