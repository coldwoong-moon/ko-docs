<!-- 원문: https://docs.pydantic.dev/2.14/api/pydantic_extra_types_mac_address/ | Pydantic 2.14.4 | 라이선스: MIT | 번역 상태: 완료 -->

# MAC 주소

<a id="pydantic_extra_types.mac_address"></a>

MAC 주소 모듈은 IEEE 802 MAC-48, EUI-48, EUI-64, 20옥텟 형식 등 다양한 형식의 MAC 주소를 파싱하고 검증하는 기능을 제공합니다.

## `MacAddress` {#pydantic_extra_types.mac_address.MacAddress}

기반 클래스: `str`

MAC 주소를 나타내며 변환, 검증, 직렬화를 위한 메서드를 제공합니다.

```py
from pydantic import BaseModel

from pydantic_extra_types.mac_address import MacAddress

class Network(BaseModel):
    mac_address: MacAddress

network = Network(mac_address='00:00:5e:00:53:01')
print(network)
# > mac_address='00:00:5e:00:53:01'
```

### `validate_mac_address` {#pydantic_extra_types.mac_address.MacAddress.validate_mac_address}

`staticmethod`

```python
validate_mac_address(value: bytes) -> str
```

제공된 바이트 값에서 MAC 주소를 검증합니다.

소스 코드: [`pydantic_extra_types/mac_address.py`](https://github.com/pydantic/pydantic-extra-types/blob/v2.10.6/pydantic_extra_types/mac_address.py#L66-L106)
