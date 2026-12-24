<!-- 원문: https://redis.io/docs/latest/develop/data-types/probabilistic/bloom-filter/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 블룸 필터

블룸 필터는 집합에 항목이 있는지 확인하는 확률적 데이터 구조입니다

??? note "블룸 필터 명령 요약(명령 11개)"

    [레퍼런스 보기](https://redis.io/docs/latest/commands/?group=bf)

    - [`BF.ADD`](https://redis.io/docs/latest/commands/bf.add/) (v1.0.0): 블룸 필터에 항목을 추가합니다
    - [`BF.CARD`](https://redis.io/docs/latest/commands/bf.card/) (v2.4.4): 블룸 필터의 카디널리티를 반환합니다
    - [`BF.DEBUG`](https://redis.io/docs/latest/commands/bf.debug/) (v1.0.0): 블룸 필터의 내부 디버그 정보를 반환합니다
    - [`BF.EXISTS`](https://redis.io/docs/latest/commands/bf.exists/) (v1.0.0): 블룸 필터에 항목이 있는지 확인합니다
    - [`BF.INFO`](https://redis.io/docs/latest/commands/bf.info/) (v1.0.0): 블룸 필터의 정보를 반환합니다
    - [`BF.INSERT`](https://redis.io/docs/latest/commands/bf.insert/) (v1.0.0): 블룸 필터에 항목을 하나 이상 추가합니다. 필터가 없으면 만듭니다
    - [`BF.LOADCHUNK`](https://redis.io/docs/latest/commands/bf.loadchunk/) (v1.0.0): 이전에 SCANDUMP로 저장한 필터를 복원합니다
    - [`BF.MADD`](https://redis.io/docs/latest/commands/bf.madd/) (v1.0.0): 블룸 필터에 항목을 하나 이상 추가합니다. 필터가 없으면 만듭니다
    - [`BF.MEXISTS`](https://redis.io/docs/latest/commands/bf.mexists/) (v1.0.0): 블룸 필터에 항목이 하나 이상 있는지 확인합니다
    - [`BF.RESERVE`](https://redis.io/docs/latest/commands/bf.reserve/) (v1.0.0): 새 블룸 필터를 만듭니다
    - [`BF.SCANDUMP`](https://redis.io/docs/latest/commands/bf.scandump/) (v1.0.0): 블룸 필터의 점진적 저장을 시작합니다

블룸 필터는 Redis Open Source의 확률적 데이터 구조로, 고정된 크기의 아주 작은 메모리 공간만 사용해 어떤 요소가 집합에 있는지 확인할 수 있게 해 줍니다.

블룸 필터는 집합의 모든 항목을 저장하는 대신 항목의 해시 표현만 저장하므로 정밀도를 일부 희생합니다. 그 대가로 블룸 필터는 공간 효율이 매우 높고 빠릅니다.

블룸 필터는 항목이 집합에 없다는 것은 보장할 수 있지만, 있다는 것은 추정만 할 수 있습니다. 따라서 항목이 집합에 없다고 응답하면(부정 응답) 실제로 그렇다고 확신할 수 있습니다. 하지만 긍정 응답은 N개 중 하나꼴로 틀립니다. 언뜻 이상해 보이지만 이런 불확실성도 컴퓨터 과학에서 쓰임새가 있습니다. 부정 응답이 더 비용이 큰 작업을 막아 주는 경우가 많기 때문입니다. 예를 들어 사용자 이름이 이미 사용 중인지, 신용카드가 도난 신고되었는지, 사용자가 광고를 이미 보았는지 등을 확인하는 경우입니다.

## 사용 사례

**금융 사기 탐지(금융)**

이 애플리케이션은 "사용자가 전에 이 위치에서 결제한 적이 있는가?"라는 질문에 답하여 사용자의 쇼핑 습관에서 의심스러운 활동을 확인합니다.

사용자마다 블룸 필터를 하나씩 사용하고 모든 트랜잭션에서 확인합니다. 매우 빠른 응답(로컬 지연 시간)을 제공합니다. 사용자가 이동하는 경우에 대비해 여러 리전에 복제합니다. 규모가 커져도 성능이 떨어지지 않게 합니다.

이런 애플리케이션에 Redis 블룸 필터를 사용하면 다음과 같은 이점이 있습니다.

- 빠른 트랜잭션 완료
- 네트워크 분할 시 트랜잭션이 중단될 가능성 감소(연결을 열어 두어야 하는 시간이 짧아짐)
- 신용카드 소유자와 소매업체 모두를 위한 추가 보안 계층

금융 업계에서 블룸 필터가 답하는 데 도움이 되는 다른 질문은 다음과 같습니다.

- 사용자가 이 제품/서비스 범주에서 구매한 적이 있는가?
- 사용자가 검증된 온라인 상점(Amazon, Apple 앱 스토어 같은 대형 소매업체 등)에서 구매할 때 일부 보안 단계를 건너뛰어야 하는가?
- 이 신용카드가 분실/도난 신고되었는가? 이 마지막 경우에 블룸 필터를 사용하면 금융 기관이 번호 자체를 드러내지 않고 도난/차단된 신용카드 번호 목록을 교환할 수 있다는 이점이 추가로 있습니다.

**광고 배치(소매, 광고)**

이 애플리케이션은 다음 질문에 답합니다.

- 사용자가 이 광고를 이미 보았는가?
- 사용자가 이 제품을 이미 구매했는가?

사용자마다 블룸 필터를 사용하여 구매한 모든 제품을 저장합니다. 추천 엔진은 새 제품을 제안하고 그 제품이 사용자의 블룸 필터에 있는지 확인합니다.

- 없으면 광고를 사용자에게 표시하고 블룸 필터에 추가합니다.
- 있으면 처리를 다시 시작하여 필터에 없는 제품을 찾을 때까지 반복합니다.

이런 애플리케이션에 Redis 블룸 필터를 사용하면 다음과 같은 이점이 있습니다.

- 맞춤형 준실시간 경험을 제공하는 비용 효율적인 방법
- 비싼 인프라에 투자할 필요 없음

**사용자 이름이 이미 사용 중인지 확인(SaaS, 콘텐츠 게시 플랫폼)**

이 애플리케이션은 다음 질문에 답합니다. 이 사용자 이름/이메일/도메인 이름/슬러그가 이미 사용되었는가?

가입한 모든 사용자 이름에 블룸 필터를 사용합니다. 새 사용자가 원하는 사용자 이름을 입력하면 앱은 그 이름이 블룸 필터에 있는지 확인합니다.

- 없으면 사용자를 만들고 사용자 이름을 블룸 필터에 추가합니다.
- 있으면 앱은 주 데이터베이스를 확인하거나 사용자 이름을 거부할 수 있습니다.

규모가 커져도 쿼리 시간은 그대로입니다.

이런 애플리케이션에 Redis 블룸 필터를 사용하면 다음과 같은 이점이 있습니다.

- 흔한 작업을 매우 빠르고 효율적으로 수행하는 방법
- 비싼 인프라에 투자할 필요 없음

## 예제

백만 가지 종류의 자전거를 만드는 제조업체가 새 모델에 중복된 모델 이름을 쓰지 않으려 한다고 가정해 보겠습니다. 블룸 필터를 사용해 중복을 감지할 수 있습니다. 다음 예제에서는 백만 개 항목을 담을 공간과 0.1% 오류율로 필터를 만듭니다. 모델 이름 하나를 추가하고 존재하는지 확인합니다. 그런 다음 여러 모델 이름을 추가하고 존재하는지 확인합니다.

=== "redis-cli"

    ```text
    > BF.RESERVE bikes:models 0.001 1000000
    OK
    > BF.ADD bikes:models "Smoky Mountain Striker"
    (integer) 1
    > BF.EXISTS bikes:models "Smoky Mountain Striker"
    (integer) 1
    > BF.MADD bikes:models "Rocky Mountain Racer" "Cloudy City Cruiser" "Windy City Wippet"
    1) (integer) 1
    2) (integer) 1
    3) (integer) 1
    > BF.MEXISTS bikes:models "Rocky Mountain Racer" "Cloudy City Cruiser" "Windy City Wippet"
    1) (integer) 1
    2) (integer) 1
    3) (integer) 1
    ```

=== "Python"

    ```python
    res1 = r.bf().reserve("bikes:models", 0.01, 1000)
    print(res1)  # >>> True

    res2 = r.bf().add("bikes:models", "Smoky Mountain Striker")
    print(res2)  # >>> True

    res3 = r.bf().exists("bikes:models", "Smoky Mountain Striker")
    print(res3)  # >>> True

    res4 = r.bf().madd(
        "bikes:models",
        "Rocky Mountain Racer",
        "Cloudy City Cruiser",
        "Windy City Wippet",
    )
    print(res4)  # >>> [True, True, True]

    res5 = r.bf().mexists(
        "bikes:models",
        "Rocky Mountain Racer",
        "Cloudy City Cruiser",
        "Windy City Wippet",
    )
    print(res5)  # >>> [True, True, True]
    ```

블룸 필터 연산: 공간 효율적인 확률적 집합 소속 검사가 필요할 때 BF.RESERVE로 필터를 만들고, BF.ADD와 BF.MADD로 항목을 추가하고, BF.EXISTS와 BF.MEXISTS로 소속 여부 확인하기

참고: 항목이 몇 개뿐이더라도 거짓 양성이 발생할 가능성은 항상 있습니다. 즉 블룸 필터에 명시적으로 추가하지 않은 항목이 "존재"한다고 나올 수 있습니다. 블룸 필터의 확률적 성질을 더 깊이 이해하려면 이 페이지 아래에 링크된 블로그 글을 참고하세요.

## 블룸 필터 예약하기

Redis 블룸 필터에서는 크기 산정 작업의 대부분이 자동으로 처리됩니다.

```
BF.RESERVE {key} {error_rate} {capacity} [EXPANSION expansion] [NONSCALING]
```

#### 1. 거짓 양성률(`error_rate`)

비율은 0과 1 사이의 십진수 값입니다. 예를 들어 원하는 거짓 양성률이 0.1%(1000개 중 1개)라면 error_rate를 0.001로 설정해야 합니다.

#### 2. 예상 용량(`capacity`)

필터에 들어갈 것으로 예상하는 전체 항목 수입니다. 정적인 집합이라면 간단하지만 시간이 지나면서 집합이 커지면 정하기가 더 어려워집니다. 이 수를 올바르게 정하는 것이 중요합니다. **너무 크게** 잡으면 메모리를 낭비하게 됩니다. **너무 작게** 잡으면 필터가 가득 차서 그 위에 새 필터를 쌓아야 합니다(하위 필터 쌓기). 필터가 여러 하위 필터를 쌓은 형태일 때 추가 지연 시간은 그대로지만 존재 확인 지연 시간은 늘어납니다. 확인이 동작하는 방식 때문입니다. 일반적인 확인은 먼저 맨 위(최신) 필터에서 수행되고, 부정 응답이 반환되면 다음 필터를 확인하는 식으로 이어집니다. 여기서 지연 시간이 추가됩니다.

#### 3. 확장(`EXPANSION`)

블룸 필터에 항목을 추가하는 작업은 데이터 구조가 "가득 차서" 실패하는 일이 없습니다. 대신 오류율이 증가하기 시작합니다. 필터를 초기화할 때 설정한 오류율에 가깝게 유지하기 위해 블룸 필터는 자동으로 확장됩니다. 즉 용량에 도달하면 하위 필터가 추가로 만들어집니다.
새 하위 필터의 크기는 마지막 하위 필터의 크기에 `EXPANSION`을 곱한 값입니다. 필터에 저장할 항목 수를 모른다면 하위 필터 수를 줄이기 위해 확장 값으로 2 이상을 사용하는 것이 좋습니다. 그렇지 않으면 메모리 사용량을 줄이기 위해 확장 값으로 1을 사용하는 것이 좋습니다. 기본 확장 값은 2입니다.

필터는 원하는 오류율을 유지하기 위해 새 하위 필터마다 해시 함수를 계속 더 추가합니다.

"어차피 확장할 것을 아는데 왜 확장률이 높은 작은 필터를 만들어야 하지?"라는 의문이 들 수 있습니다. 답은 많은 필터(예: 사용자별 또는 제품별 필터)를 유지해야 하고 그중 대부분은 작게 유지되지만 활동이 많은 일부는 확장해야 하는 경우를 위해서입니다.

#### 4. `NONSCALING`

확장하지 않을 것을 안다면 `NONSCALING` 플래그를 사용하세요. 그러면 필터가 해시 함수를 하나 덜 사용합니다. 다만 처음 할당한 용량에 도달하면 오류율이 증가하기 시작한다는 점을 기억하세요.

### 블룸 필터의 전체 크기

블룸 필터가 실제로 사용하는 메모리는 선택한 오류율의 함수입니다.

최적의 해시 함수 수는 `ceil(-ln(error_rate) / ln(2))`입니다.

원하는 `error_rate`와 최적의 해시 함수 수가 주어졌을 때 항목당 필요한 비트 수는 `-ln(error_rate) / ln(2)^2`입니다. 따라서 필터에 필요한 비트 수는 `capacity * -ln(error_rate) / ln(2)^2`입니다.

- **1%** 오류율에는 해시 함수 7개와 항목당 9.585비트가 필요합니다.
- **0.1%** 오류율에는 해시 함수 10개와 항목당 14.378비트가 필요합니다.
- **0.01%** 오류율에는 해시 함수 14개와 항목당 19.170비트가 필요합니다.

비교하자면, 소속 검사에 Redis 집합을 사용할 때 필요한 메모리는 다음과 같습니다.

```
memory_with_sets = capacity*(192b + value)
```

예를 들어 IP 주소 집합이라면 항목당 약 40바이트(320비트)가 됩니다. 거짓 양성률이 0.01%인 블룸 필터에 필요한 19.170비트보다 훨씬 큽니다.

## 블룸 필터와 쿠쿠 필터 비교

블룸 필터는 일반적으로 항목을 삽입할 때 성능과 확장성이 더 좋습니다(따라서 데이터셋에 항목을 자주 추가한다면 블룸 필터가 이상적일 수 있습니다). 쿠쿠 필터는 확인 연산이 더 빠르며 삭제도 허용합니다.

## 성능

블룸 필터의 삽입은 O(K)이며, 여기서 `k`는 해시 함수의 수입니다.

항목 확인은 O(K)이며, 필터가 쌓여 있으면 O(K*n)입니다. 여기서 n은 쌓인 필터의 수입니다.

## 학술 자료

- [Space/Time Trade-offs in Hash Coding with Allowable Errors](http://www.dragonwins.com/domains/getteched/bbc/literature/Bloom70.pdf)(Burton H. Bloom 저)
- [Scalable Bloom Filters](https://gsd.di.uminho.pt/members/cbm/ps/dbloom.pdf)

## 참고 자료

### 웨비나

1. [Probabilistic Data Structures - The most useful thing in Redis you probably aren't using](https://youtu.be/dq-0xagF7v8?t=102)

### 블로그 글

1. [RedisBloom Quick Start Tutorial](https://docs.redis.com/latest/modules/redisbloom/redisbloom-quickstart/)
1. [Developing with Bloom Filters](https://redis.io/blog/bloom-filter/)
1. [RedisBloom on Redis Software](https://redis.com/redis-enterprise/redis-bloom/)
1. [Probably and No: Redis, RedisBloom, and Bloom Filters](https://redis.com/blog/redis-redisbloom-bloom-filters/)
