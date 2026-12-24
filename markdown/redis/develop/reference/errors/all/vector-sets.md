<!-- 원문: https://redis.io/docs/latest/develop/reference/errors/all/vector-sets/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 벡터 집합 오류

Redis 8.10에서 벡터 집합 명령이 반환하는 모든 오류 메시지

`VADD`와 `VSIM` 같은 [벡터 집합](../../../data-types/vector-sets/index.md) 명령의 오류 메시지입니다. 벡터 집합 명령은 `WRONGTYPE`처럼 [Redis 서버](https://redis.io/docs/latest/develop/reference/errors/all/redis/)의 일반 오류도 반환할 수 있습니다.

## ERR

모든 벡터 집합 오류는 일반 접두사 `ERR`를 사용하며, 설명이 무엇이 잘못되었는지 알려 줍니다. 대부분은 `VADD`와 `VSIM`의 인수에 관한 것입니다. 예를 들어 벡터의 차원 수가 집합과 다르거나 `FILTER` 표현식에 구문 오류가 있습니다. 해결하려면 명령을 [`VADD`](https://redis.io/docs/latest/commands/vadd/)나 [`VSIM`](https://redis.io/docs/latest/commands/vsim/) 같은 해당 명령 페이지의 구문과 비교하세요.

| 오류 메시지 | 설명 | 반환하는 명령 |
|---|---|---|
| `ERR '-' can only be used as first argument, '+' only as second` | `VRANGE`에서 `-`는 가장 낮은 요소를, `+`는 가장 높은 요소를 의미하므로, `-`는 시작으로만, `+`는 끝으로만 작동합니다. 둘을 바꾸세요. `-` 다음에 `+`를 쓰면 모든 요소를 반환합니다. | [`VRANGE`](https://redis.io/docs/latest/commands/vrange/) |
| `ERR asked M value mismatch with existing vector set` | `VADD`의 `M` 값이 집합을 만들 때 사용한 값과 다르며, 이 값은 바꿀 수 없습니다. 모든 `VADD`에 같은 `M`을 전달하거나, 집합이 기본값 16을 사용한다면 생략하세요. `VINFO`는 집합의 값을 `hnsw-m`으로 보여 줍니다. | [`VADD`](https://redis.io/docs/latest/commands/vadd/) |
| `ERR asked quantization mismatch with existing vector set` | `VADD`의 양자화 옵션(`NOQUANT`, `Q8`, `BIN`)이 집합을 만들 때 사용한 옵션과 다르며, 이 옵션은 바꿀 수 없습니다. 모든 `VADD`에 같은 옵션을 전달하세요. 생략하면 `Q8`을 의미합니다. `VINFO`는 집합의 유형을 `quant-type`으로 보여 줍니다. | [`VADD`](https://redis.io/docs/latest/commands/vadd/) |
| `ERR cannot add projection to existing set without projection` | `VADD`에 `REDUCE`를 전달했지만 집합은 이 옵션 없이 만들어졌습니다. 집합을 만드는 첫 번째 `VADD`만 차원 축소를 켤 수 있습니다. `REDUCE`를 제거하거나 `REDUCE`로 새 집합을 만드세요. | [`VADD`](https://redis.io/docs/latest/commands/vadd/) |
| `ERR COUNT value is not an integer` | `VRANDMEMBER`에 전달한 개수가 정수가 아닙니다. 정수를 전달하세요. 양수 개수는 최대 그 수만큼의 서로 다른 요소를 반환하고, 음수 개수는 그 수만큼의 요소를 반환하며 반복될 수 있습니다. | [`VRANDMEMBER`](https://redis.io/docs/latest/commands/vrandmember/) |
| `ERR COUNT value is out of range` | `VRANDMEMBER`의 개수로 가장 작은 64비트 정수인 -9223372036854775808을 전달했습니다. 절댓값이 64비트에 들어가지 않으므로 Redis가 거부합니다. 더 작은 음수 개수를 사용하세요. | [`VRANDMEMBER`](https://redis.io/docs/latest/commands/vrandmember/) |
| `ERR element not found in set` | `VSIM`을 `ELE`로 호출했지만 지정한 요소가 벡터 집합에 없습니다. 요소 이름은 대소문자를 구분합니다. `VISMEMBER`로 이름을 확인하거나, `VALUES` 또는 `FP32`로 벡터 자체를 전달하세요. | [`VSIM`](https://redis.io/docs/latest/commands/vsim/) |
| `ERR Input dimension mismatch for projection - got <dimension> but projection expects <projection_dimension>` | 집합이 `REDUCE`로 만들어져 각 입력 벡터가 가져야 하는 값의 수가 고정되었는데, 벡터의 값 수가 다릅니다. 메시지에서 프로젝션이 기대한다고 알려 주는 차원의 벡터를 보내세요. `VSIM`은 이미 축소된 차원을 가진 벡터도 받습니다. | [`VADD`](https://redis.io/docs/latest/commands/vadd/), [`VSIM`](https://redis.io/docs/latest/commands/vsim/) |
| `ERR invalid COUNT value` | `VRANGE`의 마지막 인수인 개수가 정수가 아닙니다. 반환할 최대 요소 수를 정수로 전달하세요. 음수 개수는 범위의 모든 요소를 반환합니다. | [`VRANGE`](https://redis.io/docs/latest/commands/vrange/) |
| `ERR invalid EF` | `VADD` 또는 `VSIM`의 `EF` 값이 1에서 1000000 사이의 정수가 아닙니다. 해당 범위의 값을 전달하세요. 생략하면 `VADD`는 200을 사용하며, 일반적인 `VSIM` 값은 50에서 1000입니다. | [`VADD`](https://redis.io/docs/latest/commands/vadd/), [`VSIM`](https://redis.io/docs/latest/commands/vsim/) |
| `ERR invalid end range format` | `VRANGE`에서 범위의 끝이 유효하지 않습니다. 가장 높은 요소에는 `+`를 사용하거나, `[apple`처럼 `[`(포함) 또는 `(`(제외)로 시작하는 요소 이름을 사용하세요. | [`VRANGE`](https://redis.io/docs/latest/commands/vrange/) |
| `ERR invalid EPSILON` | `VSIM`의 `EPSILON` 값이 0보다 큰 숫자가 아닙니다. 결과의 최대 거리를 전달하세요. 보통 0과 1 사이입니다. 예를 들어 `0.2`는 유사도가 0.8 이상인 요소만 반환합니다. | [`VSIM`](https://redis.io/docs/latest/commands/vsim/) |
| `ERR invalid FILTER-EF` | `VSIM`의 `FILTER-EF` 값이 양의 정수가 아닙니다. 이 값은 `VSIM`이 `FILTER` 표현식에 대해 확인하는 요소 수를 제한합니다. 양수를 전달하거나, 생략하여 `COUNT`의 100배를 사용하세요. | [`VSIM`](https://redis.io/docs/latest/commands/vsim/) |
| `ERR invalid M` | `VADD`의 `M` 값이 4에서 4096 사이의 정수가 아닙니다. `M`은 집합의 검색 그래프에서 각 요소가 가지는 최대 링크 수를 설정합니다. 기본값은 16이며, 첫 번째 `VADD`가 집합에 대해 이를 고정합니다. | [`VADD`](https://redis.io/docs/latest/commands/vadd/) |
| `ERR invalid option` | `VEMB`는 키, 요소 이름, 선택적 `RAW` 옵션만 받습니다. 요소 이름 뒤의 다른 인수를 제거하고, 공백이 들어 있는 요소 이름은 따옴표로 묶어 하나의 인수로 만드세요. | [`VEMB`](https://redis.io/docs/latest/commands/vemb/) |
| `ERR invalid option after element` | `VADD`가 요소 이름 뒤에서 받아들이지 않는 인수나 값이 없는 옵션을 발견했습니다. 옵션은 `CAS`, `NOQUANT`, `Q8`, `BIN`, `EF`, `M`, `SETATTR`이며 요소 뒤에 옵니다. `VALUES` 뒤의 개수가 값의 수와 일치하는지도 확인하세요. | [`VADD`](https://redis.io/docs/latest/commands/vadd/) |
| `ERR invalid start range format` | `VRANGE`에서 범위의 시작이 유효하지 않습니다. 가장 낮은 요소에는 `-`를 사용하거나, `[apple`처럼 `[`(포함) 또는 `(`(제외)로 시작하는 요소 이름을 사용하세요. | [`VRANGE`](https://redis.io/docs/latest/commands/vrange/) |
| `ERR invalid vector dimension` | `VSIM`에서 `VALUES` 뒤의 개수가 정수가 아닙니다. 숫자 세 개 앞의 `VALUES 3`처럼 뒤따르는 값의 수를 전달하세요. Redis 8.10에서 `VSIM`은 보통 이를 `ERR invalid vector specification`으로 보고합니다. | [`VSIM`](https://redis.io/docs/latest/commands/vsim/) |
| `ERR invalid vector specification` | `VADD` 또는 `VSIM`의 벡터 형식이 잘못되었습니다. 1에서 65536 사이의 개수와 그 수만큼의 숫자를 `VALUES`와 함께 사용하거나, 값당 4바이트인 블롭을 `FP32`와 함께 사용하세요. `VADD`의 `REDUCE` 값은 벡터의 차원보다 크지 않은 양의 정수여야 합니다. | [`VADD`](https://redis.io/docs/latest/commands/vadd/), [`VSIM`](https://redis.io/docs/latest/commands/vsim/) |
| `ERR key does not exist` | 존재하지 않는 키에 `VDIM`을 호출했습니다. 없는 키에 대해 0을 반환하는 `VCARD`와 달리 `VDIM`은 이 오류를 반환합니다. 키 이름을 확인하거나, 먼저 `VADD`로 집합을 만드세요. | [`VDIM`](https://redis.io/docs/latest/commands/vdim/) |
| `ERR projection dimension mismatch with existing set` | `VADD`의 `REDUCE` 값이 집합을 만들 때 사용한 값과 다릅니다. 첫 번째 `VADD`와 같은 `REDUCE` 값을 전달하세요. `VINFO`는 이를 `vector-dim`으로 보여 줍니다. Redis 8.10에서는 이 경우 보통 `ERR Vector dimension mismatch`를 대신 반환합니다. | [`VADD`](https://redis.io/docs/latest/commands/vadd/) |
| `ERR syntax error in FILTER expression near: <expression>` | `VSIM`의 `FILTER` 표현식에 구문 오류가 있습니다. 메시지는 파싱에 실패한 지점부터의 표현식 또는 표현식 전체를 보여 줍니다. 괄호의 짝이 맞는지, `==`를 써야 할 곳에 `=`를 쓰지 않았는지 확인하세요. 필드 이름은 `.year > 1950`처럼 점으로 시작합니다. [해결 방법](../common/err-syntax-error.md#how-to-fix-it) | [`VSIM`](https://redis.io/docs/latest/commands/vsim/) |
| `ERR syntax error in VSIM command` | `VSIM`이 벡터 뒤에서 받아들이지 않는 인수나, 끝에 있는 `COUNT`처럼 값이 없는 옵션을 발견했습니다. 옵션을 `VSIM` 구문과 비교하고, `VALUES` 뒤의 개수가 값의 수와 일치하는지 확인하세요. [해결 방법](../common/err-syntax-error.md#how-to-fix-it) | [`VSIM`](https://redis.io/docs/latest/commands/vsim/) |
| `ERR unable to create a Vector Set: system resources issue?` | Redis가 새 벡터 집합에 필요한 잠금을 설정하지 못했습니다. 명령이 아니라 서버 리소스에 문제가 있음을 나타냅니다. 서버 로그와 시스템의 스레드 및 메모리 제한을 확인한 다음 재시도하세요. | [`VADD`](https://redis.io/docs/latest/commands/vadd/) |
| `ERR Vector dimension mismatch - got <dimension> but set has <set_dimension>` | 벡터의 값 수가 집합과 다릅니다. 집합의 차원은 첫 번째 `VADD`가 고정했습니다. 메시지가 알려 주는 차원의 벡터를 보내세요. `REDUCE`로 만든 집합에서는 모든 `VADD`가 그 `REDUCE`를 반복해야 하며, 그렇지 않으면 두 숫자가 일치하더라도 이 오류가 발생합니다. | [`VADD`](https://redis.io/docs/latest/commands/vadd/), [`VSIM`](https://redis.io/docs/latest/commands/vsim/) |
| `ERR vector type must be ELE, FP32 or VALUES` | `VSIM`에서 키 뒤의 인수는 쿼리를 전달하는 방법을 나타내야 합니다. 요소 이름과 함께 쓰는 `ELE`, 바이너리 벡터와 함께 쓰는 `FP32`, 개수 및 숫자와 함께 쓰는 `VALUES` 중 하나입니다. Redis 8.10에서 알 수 없는 유형은 보통 `ERR invalid vector specification`을 대신 반환합니다. | [`VSIM`](https://redis.io/docs/latest/commands/vsim/) |
