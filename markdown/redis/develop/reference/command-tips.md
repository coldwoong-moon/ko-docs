<!-- 원문: https://redis.io/docs/latest/develop/reference/command-tips/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# Redis 명령 팁

명령에 대한 추가 정보 얻기

명령 팁은 문자열의 배열입니다.
Redis 클라이언트에 명령에 대한 추가 정보를 제공합니다.
이 정보는 클러스터링된 배포에서 명령을 어떻게 실행하고 출력을 어떻게 처리해야 하는지 Redis 클러스터 클라이언트에 알려 줄 수 있습니다.

서버의 작업에 엄격하게 내부적인 명령의 플래그([`COMMAND`](https://redis.io/docs/latest/commands/command/) 응답의 세 번째 요소 참고)와 달리, 팁은 클라이언트에 보고되는 것 외에 다른 용도가 없습니다.

명령 팁은 임의의 문자열입니다.
하지만 다음 섹션에서는 제안된 팁을 설명하고 팁이 따를 가능성이 높은 규칙을 보여 줍니다.

## nondeterministic_output

이 팁은 명령의 출력이 결정적이지 않음을 나타냅니다.
즉, 같은 인수와 데이터로 명령을 호출해도 다른 결과가 나올 수 있습니다.
이러한 차이는 명령의 임의적인 특성(예: [`RANDOMKEY`](https://redis.io/docs/latest/commands/randomkey/)와 [`SPOP`](https://redis.io/docs/latest/commands/spop/)), 호출 시점(예: [`TTL`](https://redis.io/docs/latest/commands/ttl/)), 또는 서버의 상태와 관련된 일반적인 차이(예: [`INFO`](https://redis.io/docs/latest/commands/info/)와 [`CLIENT LIST`](https://redis.io/docs/latest/commands/client-list/)) 때문일 수 있습니다.

**참고:**
Redis 7.0 이전에 이 팁은 *random* 명령 플래그였습니다.

## nondeterministic_output_order

이 팁이 있으면 명령의 출력은 결정적이지만 순서가 임의적임을 나타냅니다(예: [`HGETALL`](https://redis.io/docs/latest/commands/hgetall/)과 [`SMEMBERS`](https://redis.io/docs/latest/commands/smembers/)).

**참고:**
Redis 7.0 이전에 이 팁은 *sort_for_script* 플래그였습니다.

## request_policy

이 팁은 클러스터링 모드에서 클라이언트가 명령을 보낼 샤드를 결정하는 데 도움이 될 수 있습니다.
*request_policy* 팁이 없는 명령에 대해 클라이언트가 구현해야 하는 기본 동작은 다음과 같습니다.

1. 명령이 키 이름 인수를 받지 않는 경우: 클라이언트는 임의의 샤드에서 명령을 실행할 수 있습니다.
1. 하나 이상의 키 이름 인수를 받는 명령의 경우: 클라이언트는 입력 키의 해시 슬롯으로 결정되는 단일 샤드로 명령을 라우팅해야 합니다.

클라이언트가 기본값과 다른 동작을 채택해야 하는 경우, *request_policy* 팁은 다음 중 하나일 수 있습니다.

- **all_nodes:** 클라이언트는 마스터와 복제본을 모두 포함한 모든 노드에서 명령을 실행해야 합니다.
    한 예로 [`CONFIG SET`](https://redis.io/docs/latest/commands/config-set/) 명령이 있습니다.
    이 팁은 키 이름 인수를 받지 않는 명령에서 사용됩니다.
    명령은 샤드마다 원자적으로 작동합니다.
- **all_shards:** 클라이언트는 모든 마스터 샤드에서 명령을 실행해야 합니다(예: [`DBSIZE`](https://redis.io/docs/latest/commands/dbsize/) 명령).
    이 팁은 키 이름 인수를 받지 않는 명령에서 사용됩니다.
    명령은 샤드마다 원자적으로 작동합니다.
- **multi_shard:** 클라이언트는 여러 샤드에서 명령을 실행해야 합니다.
    클라이언트는 입력 키 이름 인수의 해시 슬롯에 따라 입력을 나누어야 합니다.
    예를 들어 `DEL {foo} {foo}1 bar` 명령은 `DEL {foo} {foo}1`과 `DEL bar`로 나누어야 합니다.
    키가 둘 이상의 슬롯으로 해시되면, 같은 샤드가 모든 슬롯을 관리하더라도 명령을 나누어야 합니다.
    이러한 명령의 예로는 [`MSET`](https://redis.io/docs/latest/commands/mset/), [`MGET`](https://redis.io/docs/latest/commands/mget/), [`DEL`](https://redis.io/docs/latest/commands/del/)이 있습니다.
    하지만 [`SUNIONSTORE`](https://redis.io/docs/latest/commands/sunionstore/)는 모든 키가 같은 해시 슬롯에 속해야 하므로 *multi_shard*로 간주되지 않는다는 점에 유의하세요.
- **special:** [`SCAN`](https://redis.io/docs/latest/commands/scan/) 명령처럼 클라이언트의 요청 정책이 단순하지 않은 형태임을 나타냅니다.

## response_policy

이 팁은 클러스터에서 여러 샤드의 응답으로부터 클라이언트가 계산해야 하는 집계를 결정하는 데 도움이 될 수 있습니다.
*request_policy* 팁이 없는 명령의 기본 동작은 중첩된 타입(즉, 배열, 세트, 맵)의 응답에만 적용됩니다.
기본 동작에 대한 클라이언트의 구현은 다음과 같아야 합니다.

1. 명령이 키 이름 인수를 받지 않는 경우: 클라이언트는 단일 중첩 데이터 구조 안에 모든 응답을 집계할 수 있습니다.
    예를 들어 모든 샤드에 대해 [`KEYS`](https://redis.io/docs/latest/commands/keys/)를 호출하여 얻는 배열 응답이 있습니다.
    이러한 응답은 특정한 순서 없이 하나로 묶어야 합니다.
1. 하나 이상의 키 이름 인수를 받는 명령의 경우: 클라이언트는 응답의 순서를 입력 키 이름의 순서와 같게 유지해야 합니다.
    예를 들어 [`MGET`](https://redis.io/docs/latest/commands/mget/)의 집계된 응답이 있습니다.

*response_policy* 팁은 스칼라 데이터 타입으로 응답하는 명령이나, 클라이언트가 기본값이 아닌 집계를 구현할 것으로 예상되는 경우에 설정됩니다.
이 팁은 다음 중 하나일 수 있습니다.

- **one_succeeded:** 최소 하나의 샤드가 오류로 응답하지 않았으면 클라이언트는 성공을 반환해야 합니다.
    클라이언트는 처음 얻은 오류가 아닌 응답으로 응답해야 합니다.
    모든 샤드가 오류를 반환하면 클라이언트는 그중 아무 오류로나 응답할 수 있습니다.
    예를 들어 모든 샤드에 보내는 [`SCRIPT KILL`](https://redis.io/docs/latest/commands/script-kill/) 명령을 생각해 보세요.
    스크립트는 클러스터의 모든 샤드에 로드되어 있어야 하지만, [`SCRIPT KILL`](https://redis.io/docs/latest/commands/script-kill/)은 일반적으로 주어진 시점에 하나의 샤드에서만 실행됩니다.
- **all_succeeded:** 오류 응답이 없는 경우에만 클라이언트가 성공적으로 반환해야 합니다.
    오류 응답이 하나라도 있으면 집계를 무효로 하고 그 오류를 반환해야 합니다.
    그렇지 않으면 클라이언트는 오류가 아닌 응답 중 하나를 반환해야 합니다.
    예로 [`CONFIG SET`](https://redis.io/docs/latest/commands/config-set/), [`SCRIPT FLUSH`](https://redis.io/docs/latest/commands/script-flush/), [`SCRIPT LOAD`](https://redis.io/docs/latest/commands/script-load/) 명령이 있습니다.
- **agg_logical_and:** 클라이언트는 모든 응답에 대한 논리 *AND* 연산의 결과를 반환해야 합니다(정수 응답에만 적용되며, 보통 *0* 또는 *1*을 반환하는 명령의 응답입니다).
    예로 [`SCRIPT EXISTS`](https://redis.io/docs/latest/commands/script-exists/) 명령이 있습니다.
    이 명령은 주어진 SHA1 합이 스크립트 캐시에 존재하는지를 나타내는 *0*과 *1*의 배열을 반환합니다.
    집계된 응답은 모든 샤드가 주어진 스크립트 SHA1 합이 각자의 캐시에 있다고 보고한 경우에만 *1*이어야 합니다.
- **agg_logical_or:** 클라이언트는 모든 응답에 대한 논리 *OR* 연산의 결과를 반환해야 합니다(정수 응답에만 적용되며, 보통 *0* 또는 *1*을 반환하는 명령의 응답입니다).
- **agg_min:** 클라이언트는 응답 중 최솟값을 반환해야 합니다(숫자 응답에만 적용됩니다).
    예를 들어 클러스터 전체에 대한 [`WAIT`](https://redis.io/docs/latest/commands/wait/) 명령의 집계 응답은 모든 샤드의 최솟값(동기화된 복제본 수)이어야 합니다.
- **agg_max:** 클라이언트는 응답 중 최댓값을 반환해야 합니다(숫자 응답에만 적용됩니다).
- **agg_sum:** 클라이언트는 응답의 합을 반환해야 합니다(숫자 응답에만 적용됩니다).
    예: [`DBSIZE`](https://redis.io/docs/latest/commands/dbsize/).
- **special:** 이 유형의 팁은 응답 정책이 단순하지 않은 형태임을 나타냅니다.
    [`INFO`](https://redis.io/docs/latest/commands/info/)가 아주 좋은 예입니다.

## 예제

```
redis> command info ping
1)  1) "ping"
    2) (integer) -1
    3) 1) fast
    4) (integer) 0
    5) (integer) 0
    6) (integer) 0
    7) 1) @fast
       2) @connection
    8) 1) "request_policy:all_shards"
       2) "response_policy:all_succeeded"
    9) (empty array)
   10) (empty array)
```
