<!-- 원문: https://redis.io/docs/latest/develop/clients/client-side-caching/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 클라이언트 측 캐싱 소개

Redis의 서버 지원 클라이언트 측 캐싱

*클라이언트 측 캐싱*은 Redis 클라이언트와 서버 간의 네트워크 트래픽을 줄여 일반적으로 성능을 향상시킵니다.

기본적으로 (사용자 앱과 데이터베이스 사이에 위치하는) [애플리케이션 서버](https://en.wikipedia.org/wiki/Application_server)는 모든 읽기 요청에 대해 클라이언트 라이브러리를 통해 Redis 데이터베이스 서버에 접속합니다.
아래 다이어그램은 사용자 앱에서 애플리케이션 서버를 거쳐 데이터베이스로 갔다가 다시 돌아오는 통신의 흐름을 보여 줍니다.

![클라이언트 측 캐싱을 사용하지 않으면 모든 읽기 요청이 앱에서 애플리케이션 서버를 거쳐 Redis로 갔다가 돌아옴](../../../../redis/img/csc_CSCNoCache.drawio.svg)

클라이언트 측 캐싱을 사용하면 클라이언트 라이브러리는 데이터베이스에서 데이터 항목을 가져올 때 데이터 항목의 로컬 캐시를 유지합니다. 같은 항목이 다시 필요하면 클라이언트는 데이터베이스 대신 캐시에서 읽기 요청을 처리할 수 있습니다.

![클라이언트 측 캐싱을 사용하면 클라이언트 라이브러리가 로컬 캐시에서 읽기에 응답하므로 지연 시간이 짧아지고 Redis의 부하가 줄어듦](../../../../redis/img/csc_CSCWithCache.drawio.svg)

캐시에 접근하는 것은 네트워크를 통해 데이터베이스와 통신하는 것보다 훨씬 빠르며 네트워크 트래픽도 줄여 줍니다. 클라이언트 측 캐싱은 데이터베이스 서버의 부하를 줄이므로 더 적은 하드웨어 리소스로 서버를 실행할 수 있습니다.

다른 형태의 [캐싱](https://en.wikipedia.org/wiki/Cache_(computing))과 마찬가지로, 클라이언트 측 캐싱은 ([파레토 법칙](https://en.wikipedia.org/wiki/Pareto_principle)에 따라) 데이터의 작은 부분 집합이 나머지 데이터보다 훨씬 더 자주 접근되는 매우 일반적인 사용 사례에서 잘 동작합니다.

## 데이터가 변경될 때 캐시 업데이트하기 {#tracking}

모든 캐싱 시스템은 메인 데이터베이스에서 해당 데이터가 변경될 때 캐시의 데이터를 업데이트하는 방식을 구현해야 합니다. Redis는 *추적(tracking)*이라는 접근 방식을 사용합니다.

클라이언트 측 캐싱이 활성화되면 Redis 서버는 각 클라이언트 연결이 이전에 읽은 키의 집합을 기억, 즉 *추적*합니다. 여기에는 [`GET`](https://redis.io/docs/latest/commands/get/) 명령처럼 클라이언트가 데이터를 직접 읽는 경우와, [`STRLEN`](https://redis.io/docs/latest/commands/strlen/)처럼 서버가 저장된 데이터에서 값을 계산하는 경우가 포함됩니다. 어떤 클라이언트든 추적되는 키에 새로운 데이터를 쓰면, 서버는 이전에 그 키에 접근한 모든 클라이언트에 무효화 메시지를 보냅니다. 이 메시지는 캐시된 데이터 사본이 더 이상 유효하지 않음을 클라이언트에 경고하며, 클라이언트는 이에 대응하여 오래된 데이터를 제거합니다. 다음에 클라이언트가 같은 키에서 읽을 때는 데이터베이스에 직접 접근하고 업데이트된 데이터로 캐시를 새로 고칩니다.

!!! note "참고"

    클라이언트의 연결(연결 풀의 연결 포함)이 하나라도 끊어지면 클라이언트는 클라이언트 측 캐시에서 모든 키를 비웁니다. 그런 다음 아직 활성 상태인 연결에서 이후의 읽기에 대해 캐싱이 재개됩니다.

아래 시퀀스 다이어그램은 두 클라이언트가 같은 키에 접근하고 업데이트할 때 어떻게 상호 작용할 수 있는지 보여 줍니다.

![시퀀스 다이어그램: 두 클라이언트가 Redis에서 city를 읽은 후 캐시하고, 이후 city에 대한 업데이트가 두 캐시를 모두 무효화함](../../../../redis/img/csc_CSCSeqDiagram.drawio.svg)

## 어떤 클라이언트 라이브러리가 클라이언트 측 캐싱을 지원하나요?

다음 클라이언트 라이브러리는 명시된 버전부터 CSC를 지원합니다.

| 클라이언트 | 버전 |
| :-- | :-- |
| [`redis-py`](redis-py/connect.md#connect-using-client-side-caching) | v5.1.0 |
| [`Jedis`](https://redis.io/docs/latest/develop/clients/jedis/connect/#connect-using-client-side-caching) | v5.2.0 |
| [`node-redis`](https://redis.io/docs/latest/develop/clients/nodejs/connect/#connect-using-client-side-caching) | v5.1.0 |
| [`go-redis`](https://redis.io/docs/latest/develop/clients/go/connect/#connect-using-client-side-caching) | v9.22.0 |

다른 일부 클라이언트도 서버에서 CSC를 구성하는 [`CLIENT TRACKING`](https://redis.io/docs/latest/commands/client-tracking/) 명령을 지원하지만, 이것이 CSC에 필요한 기능을 자체적으로 지원한다는 의미는 아니라는 점에 유의하세요.

## 어떤 명령이 데이터를 캐시할 수 있나요?

다음을 제외한 모든 읽기 전용 명령(`@read` [ACL 범주](../../operate/oss_and_stack/management/security/acl.md)가 있는 명령)은 캐시된 데이터를 사용합니다.

- [확률적](../data-types/probabilistic/index.md) 데이터 타입과 [시계열](../data-types/timeseries/index.md) 데이터 타입에 대한 모든 명령.
    이러한 타입은 자주 업데이트되도록 설계되었으므로 캐싱의 이점이 거의 또는 전혀 없습니다.
- [`HRANDFIELD`](https://redis.io/docs/latest/commands/hrandfield/), [`HSCAN`](https://redis.io/docs/latest/commands/hscan/), [`ZRANDMEMBER`](https://redis.io/docs/latest/commands/zrandmember/) 같은 비결정적 명령. 이러한 명령은 설계상 호출할 때마다 다른 결과를 제공합니다.
- [`FT.SEARCH`](https://redis.io/docs/latest/commands/ft.search/) 같은 Redis Search 명령(`FT.*` 접두사가 있는 명령).

클라이언트 측 캐싱을 사용할 때 [`MONITOR`](https://redis.io/docs/latest/commands/monitor/) 명령을 사용하여 서버의 동작을 확인할 수 있습니다. `MONITOR`는 서버의 활동만 보고하므로, 캐시할 수 있는 키에 처음 접근하면 서버가 응답하는 것을 볼 수 있습니다. 하지만 이후의 접근은 캐시에서 처리되므로, 클라이언트 측 캐싱이 올바르게 동작하면 `MONITOR`는 서버 활동을 보고하지 않아야 합니다.

## 명령에 대해 어떤 데이터가 캐시되나요?

대체로 명령 호출에 대한 특정 응답의 데이터는 처음 사용된 후 캐시됩니다. 그 데이터의 부분 집합이나 그 데이터에서 계산한 값은 평소처럼 서버에서 가져온 다음 별도로 캐시됩니다. 예를 들면 다음과 같습니다.

- [`GET`](https://redis.io/docs/latest/commands/get/)이 가져온 전체 문자열이 캐시에 추가됩니다. [`SUBSTR`](https://redis.io/docs/latest/commands/substr/)이 가져온 같은 문자열의 일부는 처음에 서버에서 계산된 다음 원래 문자열과 별도로 캐시됩니다.
- 문자열에 [`GETBIT`](https://redis.io/docs/latest/commands/getbit/)이나 [`BITFIELD`](https://redis.io/docs/latest/commands/bitfield/)를 사용하면 반환된 값이 원래 문자열과 별도로 캐시됩니다.
- 키로 접근하는 복합 데이터 타입([해시](../data-types/hashes.md), [JSON](../data-types/json/index.md), [세트](../data-types/sets.md), [정렬된 세트](../data-types/sorted-sets.md))의 경우, 전체 객체는 개별 필드와 별도로 캐시됩니다.
    따라서 `JSON.GET mykey $`와 `JSON.GET mykey $.myfield`의 결과는 캐시에 별도의 항목을 만듭니다.
- [리스트](../data-types/lists.md), [스트림](../data-types/streams/index.md), [정렬된 세트](../data-types/sorted-sets.md)의 범위는 해당 범위가 속한 객체와 별도로 캐시됩니다. 마찬가지로 [`SINTER`](https://redis.io/docs/latest/commands/sinter/)와 [`SDIFF`](https://redis.io/docs/latest/commands/sdiff/)가 반환한 부분 집합도 별도의 캐시 항목을 만듭니다.
- [`MGET`](https://redis.io/docs/latest/commands/mget/) 같은 다중 키 읽기 명령의 경우 키의 순서가 중요합니다. 예를 들어 서버는 지정한 순서대로 값을 반환하므로 `MGET name:1 name:2`는 `MGET name:2 name:1`과 별도로 캐시됩니다.
- 데이터 타입에서 계산한 불리언 값이나 숫자 값(예: [`SISMEMBER`](https://redis.io/docs/latest/commands/sismember/)와 [`LLEN`](https://redis.io/docs/latest/commands/llen/))은 해당 값이 참조하는 객체와 별도로 캐시됩니다.

## 사용 권장 사항

다른 캐싱 시스템과 마찬가지로 클라이언트 측 캐싱에는 몇 가지 제한 사항이 있습니다.

- 캐시에서 사용할 수 있는 메모리 양은 제한되어 있습니다. 한도에 도달하면 클라이언트는 새로운 항목을 위한 공간을 만들기 위해 유용할 수도 있는 항목을 캐시에서 *제거*해야 합니다.
- 캐시 실패, 추적, 무효화 메시지는 항상 약간의 성능 저하를 추가합니다.

다음은 이러한 제한 사항 안에서 클라이언트 측 캐싱을 효율적으로 사용하는 데 도움이 되는 몇 가지 지침입니다.

- **캐시에 적합하지 않은 데이터에는 별도의 연결을 사용하세요**:
    캐싱은 자주 읽고 드물게 업데이트되는 키에 가장 큰 이점을 제공합니다. 하지만 카운터와 점수판처럼 자주 업데이트되는 데이터도 있을 수 있습니다. 이런 경우 무효화 메시지의 성능 오버헤드가 캐싱으로 절약되는 것보다 클 수 있습니다. 캐시에 적합하지 않은 모든 데이터에는 클라이언트 측 캐싱을 사용하지 *않는* 별도의 연결을 사용하여 이 문제를 피하세요.
- **캐시할 수 있는 항목 수를 추정하세요**: 클라이언트 라이브러리에서는 캐시에 담을 최대 항목 수를 지정할 수 있습니다. 원하는 메모리 내 캐시의 최대 크기를 저장하려는 항목의 평균 크기로 나누어 이 숫자의 추정치를 계산할 수 있습니다(키의 메모리 사용량을 얻으려면 [`MEMORY USAGE`](https://redis.io/docs/latest/commands/memory-usage/) 명령을 사용하세요). 예를 들어 캐시에 10MB(또는 10485760바이트)를 사용할 수 있고 항목의 평균 크기가 80바이트라면, 캐시에 약 10485760 / 80 = 131072개의 항목을 넣을 수 있습니다. 현실적인 테스트 부하로 서버의 메모리 사용량을 모니터링하여 추정치를 위아래로 조정하세요.

    ## 레퍼런스

    Redis 서버는 주요 Redis 클라이언트가 사용하지 않지만 사용자 지정 클라이언트와 기타 고급 애플리케이션에 유용할 수 있는 클라이언트 측 캐싱용 추가 기능을 구현합니다. 클라이언트 측 캐싱에 사용할 수 있는 모든 옵션에 대한 전체 기술 가이드는 [클라이언트 측 캐싱 레퍼런스](../reference/client-side-caching.md)를 참고하세요.
