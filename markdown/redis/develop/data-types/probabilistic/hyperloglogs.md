<!-- 원문: https://redis.io/docs/latest/develop/data-types/probabilistic/hyperloglogs/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# HyperLogLog

HyperLogLog는 집합의 카디널리티를 추정하는 확률적 데이터 구조입니다.

??? note "HyperLogLog 명령 요약(명령 5개)"

    [레퍼런스 보기](https://redis.io/docs/latest/commands/?group=hyperloglog)

    - [`PFADD`](https://redis.io/docs/latest/commands/pfadd/) (v2.8.9): HyperLogLog 키에 요소를 추가합니다. 키가 없으면 만듭니다.
    - [`PFCOUNT`](https://redis.io/docs/latest/commands/pfcount/) (v2.8.9): HyperLogLog 키가 관측한 집합의 근사 카디널리티를 반환합니다.
    - [`PFDEBUG`](https://redis.io/docs/latest/commands/pfdebug/) (v2.8.9): HyperLogLog 값을 디버깅하는 내부 명령입니다.
    - [`PFMERGE`](https://redis.io/docs/latest/commands/pfmerge/) (v2.8.9): 하나 이상의 HyperLogLog 값을 하나의 키로 병합합니다.
    - [`PFSELFTEST`](https://redis.io/docs/latest/commands/pfselftest/) (v2.8.9): HyperLogLog 값을 테스트하는 내부 명령입니다.

HyperLogLog는 집합의 카디널리티를 추정하는 확률적 데이터 구조로, 완벽한 정확도를 공간 효율과 맞바꿉니다. Redis 구현은 최대 12KB의 메모리를 사용하며 0.81%의 표준 오차율을 제공합니다.

고유한 항목을 세려면 보통 세려는 항목 수에 비례하는 메모리가 필요합니다. 여러 번 세지 않으려면 과거에 이미 본 요소를 기억해야 하기 때문입니다. 하지만 메모리를 정밀도와 맞바꾸는 알고리즘들이 있습니다. 이 알고리즘들은 표준 오차가 있는 추정치를 반환하며, Redis의 HyperLogLog 구현에서는 이 오차가 1% 미만입니다. 이 알고리즘의 놀라운 점은 더 이상 센 항목 수에 비례하는 메모리를 사용할 필요가 없고 일정한 양의 메모리만 사용하면 된다는 것입니다. 최악의 경우 12k바이트이며, HyperLogLog(이제부터 HLL이라고 부르겠습니다)가 본 요소가 아주 적으면 훨씬 적습니다.

Redis의 HLL은 엄밀히 말하면 다른 데이터 구조이지만 Redis 문자열로 인코딩됩니다. 따라서 [`GET`](https://redis.io/docs/latest/commands/get/)을 호출하여 HLL을 직렬화하고 [`SET`](https://redis.io/docs/latest/commands/set/)을 호출하여 서버로 다시 역직렬화할 수 있습니다.

개념적으로 HLL API는 같은 작업을 집합으로 하는 것과 비슷합니다. 관찰한 모든 요소를 [`SADD`](https://redis.io/docs/latest/commands/sadd/)로 집합에 넣고 [`SCARD`](https://redis.io/docs/latest/commands/scard/)로 집합 안의 요소 수를 확인하면 됩니다. [`SADD`](https://redis.io/docs/latest/commands/sadd/)는 기존 요소를 다시 추가하지 않으므로 이 요소들은 고유합니다.

데이터 구조에는 실제 요소가 포함되지 않은 상태만 들어 있으므로 HLL에 실제로 *항목을 추가*하는 것은 아니지만 API는 같습니다.

- 새 요소를 볼 때마다 [`PFADD`](https://redis.io/docs/latest/commands/pfadd/)로 개수에 추가합니다.
- [`PFADD`](https://redis.io/docs/latest/commands/pfadd/) 명령으로 추가한 고유 요소의 현재 근삿값을 가져오려면 [`PFCOUNT`](https://redis.io/docs/latest/commands/pfcount/) 명령을 사용합니다. 서로 다른 두 HLL을 병합해야 하면 [`PFMERGE`](https://redis.io/docs/latest/commands/pfmerge/) 명령을 사용할 수 있습니다. HLL은 고유 요소의 근사 개수를 제공하므로 병합 결과는 두 원본 HLL에 걸친 고유 요소 수의 근삿값이 됩니다.

## 예제

=== "redis-cli"

    ```text
    > PFADD bikes Hyperion Deimos Phoebe Quaoar
    (integer) 1
    > PFCOUNT bikes
    (integer) 4
    > PFADD commuter_bikes Salacia Mimas Quaoar
    (integer) 1
    > PFMERGE all_bikes bikes commuter_bikes
    OK
    > PFCOUNT all_bikes
    (integer) 6
    ```

=== "Python"

    ```python
    res1 = r.pfadd("bikes", "Hyperion", "Deimos", "Phoebe", "Quaoar")
    print(res1)  # >>> 1

    res2 = r.pfcount("bikes")
    print(res2)  # >>> 4

    res3 = r.pfadd("commuter_bikes", "Salacia", "Mimas", "Quaoar")
    print(res3)  # >>> 1

    res4 = r.pfmerge("all_bikes", "bikes", "commuter_bikes")
    print(res4)  # >>> True

    res5 = r.pfcount("all_bikes")
    print(res5)  # >>> 6
    ```

HyperLogLog 연산: 공간 효율적인 카디널리티 추정이 필요할 때 PFADD로 HyperLogLog에 항목을 추가하고, PFCOUNT로 카디널리티를 추정하고, PFMERGE로 HyperLogLog 결합하기

이 데이터 구조의 사용 사례로는 매일 사용자가 검색 양식에서 수행하는 고유 쿼리 수, 웹 페이지의 고유 방문자 수 세기와 이와 비슷한 경우가 있습니다.

Redis는 HLL의 합집합도 수행할 수 있습니다. 자세한 내용은 [전체 문서](https://redis.io/docs/latest/commands/?group=hyperloglog)를 참고하세요.

## 사용 사례

**웹 페이지의 익명 고유 방문(SaaS, 분석 도구)**

이 애플리케이션은 다음 질문에 답합니다.

- 이 페이지의 오늘 고유 방문 수는 얼마인가?
- 이 노래를 재생한 고유 사용자는 몇 명인가?
- 이 동영상을 본 고유 사용자는 몇 명인가?

!!! note "참고"

    일부 국가에서는 IP 주소나 다른 종류의 개인 식별자를 저장하는 것이 불법이므로 웹사이트에서 고유 방문자 통계를 얻을 수 없습니다.

페이지(동영상/노래)마다 기간별로 HyperLogLog를 하나씩 만들고, 방문할 때마다 모든 IP/식별자를 여기에 추가합니다.

## 성능

HyperLogLog에 쓰기([`PFADD`](https://redis.io/docs/latest/commands/pfadd/))와 읽기([`PFCOUNT`](https://redis.io/docs/latest/commands/pfcount/))는 일정한 시간과 공간으로 수행됩니다. HLL 병합은 O(n)이며, 여기서 *n*은 스케치의 수입니다.

## 제한

HyperLogLog는 최대 18,446,744,073,709,551,616(2^64)개의 멤버를 가진 집합의 카디널리티를 추정할 수 있습니다.

## 더 알아보기

- [Redis new data structure: the HyperLogLog](http://antirez.com/news/75)에는 이 데이터 구조와 Redis 구현에 대한 자세한 내용이 많이 있습니다.
- [Redis HyperLogLog Explained](https://www.youtube.com/watch?v=MunL8nnwscQ)는 Redis HyperLogLog 데이터 구조를 사용해 교통 히트맵을 만드는 방법을 보여 줍니다.
