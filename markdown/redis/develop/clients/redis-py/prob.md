<!-- 원문: https://redis.io/docs/latest/develop/clients/redis-py/prob/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 확률적 데이터 타입

Redis에서 근사 계산을 사용하는 방법을 알아봅니다.

Redis는 값을 정확하게가 아니라 근사적으로 계산할 수 있게 하는 여러
[확률적 데이터 타입](../../data-types/probabilistic/index.md)을
지원합니다.
이 타입은 두 가지 기본 범주로 나뉩니다.

- [집합 연산](#set-operations): 이 타입을 사용하면 고유한 값의 집합에 있는
    항목 수와 주어진 값이 집합의 멤버인지 여부를 (근사적으로) 계산할 수
    있습니다.
- [통계](#statistics): 이 타입은 목록에 있는 숫자 데이터 포인트의
    분위수, 순위, 빈도 같은 통계의 근삿값을
    제공합니다.

이러한 근사 계산이 유용한 이유를 알아보기 위해, 하루 동안 웹사이트에
접근한 고유 IP 주소의 수를 세는 작업을 생각해 보세요.

각 IP 주소를 문자열로 제공하는 코드가 이미 있다고 가정하면,
[집합](../../data-types/sets.md)을 사용하여 Redis에 주소를
기록할 수 있습니다.

```python
r.sadd("ip_tracker", new_ip_address)
```

집합에는 각 키가 한 번만 들어갈 수 있으므로, 같은 주소가 하루 동안
다시 나타나더라도 새 인스턴스는 집합을 변경하지 않습니다. 하루가
끝나면 `scard()` 함수를 사용하여 고유한 주소의 정확한 수를
얻을 수 있습니다.

```python
num_distinct_ips = r.scard("ip_tracker")
```

이 방식은 단순하고 효과적이며 정확하지만, 웹사이트가 매우 바쁘면
`ip_tracker` 집합이 매우 커져 많은 메모리를
소비할 수 있습니다.

사용량 통계를 제공할 때는 고유 IP 주소의 수를 천 단위나 그 이상으로
반올림할 것이므로 정확히 맞추는 것은 중요하지 않습니다. 더 낮은
메모리 소비를 위해 정확도를 어느 정도 포기할 수 있다면
유용할 것입니다. 확률적 데이터 타입은 바로 이러한 종류의 절충을
제공합니다. 구체적으로 아래에서 설명하는 것처럼
[HyperLogLog](#set-cardinality) 데이터 타입을 사용하여 집합에 있는 항목의 대략적인
수를 셀 수 있습니다.

일반적으로 확률적 데이터 타입을 사용하면 오차 범위가 제한된 근사를
수행할 수 있으며, 동등한 정확한 계산보다 메모리 소비나 실행 시간이
훨씬 적습니다.

## 집합 연산

Redis는 다음과 같은 근사 집합 연산을 지원합니다.

- [멤버십](#set-membership):
    [블룸 필터](../../data-types/probabilistic/bloom-filter.md)와
    [쿠쿠 필터](../../data-types/probabilistic/cuckoo-filter.md)
    데이터 타입을 사용하면 주어진 항목이 집합의 멤버인지 여부를 추적할 수 있습니다.
- [카디널리티](#set-cardinality):
    [HyperLogLog](../../data-types/probabilistic/hyperloglogs.md)
    데이터 타입은 집합에 있는 항목 수, 즉 집합의 *카디널리티*에 대한
    근삿값을 제공합니다.

아래 절에서 이러한 연산을 더 자세히 설명합니다.

### 집합 멤버십 {#set-membership}

[블룸 필터](../../data-types/probabilistic/bloom-filter.md)와
[쿠쿠 필터](../../data-types/probabilistic/cuckoo-filter.md)
객체는 특정 항목이 집합에 추가되었는지 여부를 추적할 수 있는 집합
멤버십 연산을 제공합니다. 이 두 타입은 메모리 사용량과 속도 면에서
서로 다른 절충점을 제공하므로 사용 사례에 가장 적합한 것을
선택할 수 있습니다. 두 타입 모두 집합에 항목이 있는 경우와 없는 경우
사이에 비대칭이 있다는 점에 유의하세요. 항목이 없다고 보고되면 확실히
없는 것이지만, 있다고 보고되면 실제로는 없을 가능성이
조금 있습니다.

[집합](../../data-types/sets.md)처럼 문자열을 직접 저장하는 대신,
블룸 필터는 문자열의
[해시 값](https://en.wikipedia.org/wiki/Hash_function)이 있는지 여부를 기록합니다.
이는 추가하는 항목 수와 관계없이 고정된 메모리 크기로
집합의 멤버십을 매우 간결하게 표현합니다.
다음 예제는 사용자 목록을 나타내는 블룸 필터에 몇 개의
이름을 추가하고 목록에 사용자가 있는지 없는지 확인합니다.
블룸 필터 명령에 접근하려면 `bf()` 메서드를 사용해야 한다는 점에 유의하세요.

```python
res1 = r.bf().madd("recorded_users", "andy", "cameron", "david", "michelle")
print(res1)  # >>> [1, 1, 1, 1]

res2 = r.bf().exists("recorded_users", "cameron")
print(res2)  # >>> 1

res3 = r.bf().exists("recorded_users", "kaitlyn")
print(res3)  # >>> 0
```

기초: 블룸 필터를 사용하여 거짓 양성 가능성이 있는 메모리 효율적인 집합 멤버십 테스트하기

쿠쿠 필터는 블룸 필터와 비슷한 기능을 갖추고 있지만, 아래 예제처럼
집합에서 해시를 제거하는 삭제 연산도 지원합니다. 쿠쿠 필터 명령에
접근하려면 `cf()` 메서드를 사용해야 한다는 점에
유의하세요.

```python
res4 = r.cf().add("other_users", "paolo")
print(res4)  # >>> 1

res5 = r.cf().add("other_users", "kaitlyn")
print(res5)  # >>> 1

res6 = r.cf().add("other_users", "rachel")
print(res6)  # >>> 1

res7 = r.cf().mexists("other_users", "paolo", "rachel", "andy")
print(res7)  # >>> [1, 1, 0]

res8 = r.cf().delete("other_users", "paolo")
print(res8)  # >>> 1

res9 = r.cf().exists("other_users", "paolo")
print(res9)  # >>> 0
```

기초: 쿠쿠 필터를 사용하여 삭제를 지원하고 블룸 필터보다 빠르게 조회하는 집합 멤버십 테스트하기

이 두 데이터 타입 중 어느 것을 선택할지는 사용 사례에 따라 다릅니다.
블룸 필터는 일반적으로 새 항목을 추가할 때 쿠쿠 필터보다 빠르고
메모리 사용량도 더 적습니다. 쿠쿠 필터는 일반적으로 멤버십을
확인할 때 더 빠르고 삭제 연산도 지원합니다. 두 타입에 대한 자세한 정보와
비교는
[블룸 필터](../../data-types/probabilistic/bloom-filter.md)와
[쿠쿠 필터](../../data-types/probabilistic/cuckoo-filter.md)
레퍼런스 페이지를 참고하세요.

### 집합 카디널리티 {#set-cardinality}

[HyperLogLog](../../data-types/probabilistic/hyperloglogs.md)
객체는 집합의 카디널리티를 계산합니다. 항목을 추가하면
HyperLogLog는 고유한 집합 멤버의 수를 추적하지만, 멤버를
가져오거나 어떤 항목이 추가되었는지 쿼리할 수는 없습니다.
둘 이상의 HyperLogLog를 병합하여 이들이 나타내는 집합의
[합집합](https://en.wikipedia.org/wiki/Union_(set_theory))의 카디널리티를
구할 수도 있습니다.

```python
res10 = r.pfadd("group:1", "andy", "cameron", "david")
print(res10)  # >>> 1

res11 = r.pfcount("group:1")
print(res11)  # >>> 3

res12 = r.pfadd("group:2", "kaitlyn", "michelle", "paolo", "rachel")
print(res12)  # >>> 1

res13 = r.pfcount("group:2")
print(res13)  # >>> 4

res14 = r.pfmerge("both_groups", "group:1", "group:2")
print(res14)  # >>> True

res15 = r.pfcount("both_groups")
print(res15)  # >>> 7
```

기초: 고유한 항목 수를 메모리 효율적으로 세기 위해 HyperLogLog로 집합 카디널리티 추정하기

HyperLogLog가 제공하는 주요 이점은 메모리 사용량이 매우
적다는 것입니다. 최대 12KB의 메모리를 사용하여 1% 미만의 표준 오차로
최대 2^64개의 항목을 셀 수 있습니다. 따라서 웹사이트에 접근하는
고유 IP 주소의 총수나 하루 안에 구매하는
고유 은행 카드 번호의 총수 같은 것을
세는 데 매우 유용합니다.

## 통계

Redis는 숫자 데이터 집합에 대한 여러 근사 통계 계산을
지원합니다.

- [빈도](#frequency):
    [Count-min 스케치](../../data-types/probabilistic/count-min-sketch.md)
    데이터 타입을 사용하면 데이터 스트림에서 레이블이 있는 항목의 대략적인 빈도를 구할 수 있습니다.
- [분위수](#quantiles):
    [t-digest](../../data-types/probabilistic/t-digest.md)
    데이터 타입은 데이터 스트림에서 쿼리 값의 분위수를 추정합니다.
- [순위](#ranking):
    [Top-K](../../data-types/probabilistic/top-k.md) 데이터 타입은
    데이터 스트림에서 레이블이 있는 항목의 빈도별 순위를 추정합니다.

아래 절에서 이러한 연산을 더 자세히 설명합니다.

### 빈도

[Count-min 스케치](../../data-types/probabilistic/count-min-sketch.md)(CMS)
객체는 문자열 레이블로 표현되는 관련 항목 집합의 개수를
유지합니다. 개수는 근삿값이지만, 개수를 실제 값에 얼마나 가깝게
유지할지(비율로)와 이 원하는 범위 안에 유지하지 못할
허용 가능한 확률을 지정할 수
있습니다. 예를 들어 개수가 실제 값의 0.1% 이내로 유지되고
이 한도를 벗어날 확률이 0.05%가 되도록 요청할 수
있습니다. 아래 예제는 Count-min 스케치 객체를 만들고
데이터를 추가한 다음 쿼리하는 방법을 보여 줍니다.
Count-min 스케치 명령에 접근하려면 `cms()` 메서드를 사용해야 한다는
점에 유의하세요.

```python
# Specify that you want to keep the counts within 0.01
# (1%) of the true value with a 0.005 (0.5%) chance
# of going outside this limit.
res16 = r.cms().initbyprob("items_sold", 0.01, 0.005)
print(res16)  # >>> True

# The parameters for `incrby()` are two lists. The count
# for each item in the first list is incremented by the
# value at the same index in the second list.
res17 = r.cms().incrby(
    "items_sold",
    ["bread", "tea", "coffee", "beer"],  # Items sold
    [300, 200, 200, 100]
)
print(res17)  # >>> [300, 200, 200, 100]

res18 = r.cms().incrby(
    "items_sold",
    ["bread", "coffee"],
    [100, 150]
)
print(res18)  # >>> [400, 350]

res19 = r.cms().query("items_sold", "bread", "tea", "coffee", "beer")
print(res19)  # >>> [400, 200, 350, 100]
```

기초: 데이터 스트림에 대한 메모리 효율적인 통계를 위해 Count-min 스케치로 대략적인 항목 빈도 추적하기

[정렬된 집합](../../data-types/sorted-sets.md)으로
정확한 개수를 유지하는 것에 비해 CMS를 사용할 때의 장점은
항목 수가 많더라도 CMS의 메모리 사용량이 매우 적고 고정되어
있다는 것입니다. CMS 객체를 사용하여 일일 판매 항목 수,
사이트의 개별 웹 페이지 접근 수, 그 밖의 비슷한 통계를
유지하세요.

#### 셀 크기 선택과 개수 감소

Redis 8.12 및 redis-py 8.2.0부터 Count-min 스케치에서 각 카운터의
크기를 선택할 수 있습니다. 셀이 작으면 메모리를 덜 사용하지만 더 낮은
개수에서 오버플로가 발생합니다. 크기를 선택하려면 바이트 수(`1`, `2`, `4` 또는 `8`)를
[`initbydim()`](https://redis.io/docs/latest/commands/cms.initbydim/) 또는
[`initbyprob()`](https://redis.io/docs/latest/commands/cms.initbyprob/)의
`cell_size` 인수로 전달합니다. 기본값은 `4`입니다.
[`info()`](https://redis.io/docs/latest/commands/cms.info)는 `cell_size`로 크기를 반환합니다.

[`incrby()`](https://redis.io/docs/latest/commands/cms.incrby/)는 개수를 낮추는
음수 증분도 받습니다.

```python
res1 = r.cms().initbydim("items", 2000, 5, 1)
print(res1)
# >>> True

info = r.cms().info("items")
print(info.cell_size)
# >>> 1

res2 = r.cms().incrby("items", ["bike:1"], [5])
print(res2)
# >>> [5]

# A negative increment lowers the count.
res3 = r.cms().incrby("items", ["bike:1"], [-3])
print(res3)
# >>> [2]
```

셀 크기와 음수 증분: 1바이트 카운터로 Count-min 스케치를 만들고, info()로 크기를 읽고, 음수 증분으로 개수 낮추기

### 분위수

[분위수](https://en.wikipedia.org/wiki/Quantile)는 표본의 특정 비율이
그 아래에 있는 값입니다. 예를 들어 사람들의 키 측정값 집합에서
0.75 분위수는 전체 사람 키의 75%가 그 아래에 있는
키 값입니다.
[백분위수](https://en.wikipedia.org/wiki/Percentile)는 비율을 백분율로
표현한다는 점을 제외하면 분위수와 동일합니다.

[t-digest](../../data-types/probabilistic/t-digest.md)
객체는 집합의 각 값을 명시적으로 저장하지 않고도 추가된 값
집합에서 분위수를 추정할 수 있습니다. 표본 수가 많을 때
메모리를 크게 절약할 수 있습니다.

아래 예제는 t-digest 객체에 데이터 표본을 추가하고
최솟값과 최댓값, 0.75 분위수,
그리고 사실상 분위수 함수의 역함수인
[누적 분포 함수](https://en.wikipedia.org/wiki/Cumulative_distribution_function)(CDF)
같은 몇 가지 기본 통계를 얻는 방법을 보여 줍니다. 또한
둘 이상의 t-digest 객체를 병합하여 결합된 데이터 집합을
쿼리하는 방법도 보여 줍니다. t-digest 명령에 접근하려면
`tdigest()` 메서드를 사용해야 한다는 점에 유의하세요.

```python
res20 = r.tdigest().create("male_heights")
print(res20)  # >>> True

res21 = r.tdigest().add(
    "male_heights",
    [175.5, 181, 160.8, 152, 177, 196, 164]
)
print(res21)  # >>> OK

res22 = r.tdigest().min("male_heights")
print(res22)  # >>> 152.0

res23 = r.tdigest().max("male_heights")
print(res23)  # >>> 196.0

res24 = r.tdigest().quantile("male_heights", 0.75)
print(res24)  # >>> 181

# Note that the CDF value for 181 is not exactly
# 0.75. Both values are estimates.
res25 = r.tdigest().cdf("male_heights", 181)
print(res25)  # >>> [0.7857142857142857]

res26 = r.tdigest().create("female_heights")
print(res26)  # >>> True

res27 = r.tdigest().add(
    "female_heights",
    [155.5, 161, 168.5, 170, 157.5, 163, 171]
)
print(res27)  # >>> OK

res28 = r.tdigest().quantile("female_heights", 0.75)
print(res28)  # >>> [170]

res29 = r.tdigest().merge(
    "all_heights", 2, "male_heights", "female_heights"
)
print(res29)  # >>> OK

res30 = r.tdigest().quantile("all_heights", 0.75)
print(res30)  # >>> [175.5]
```

기초: 큰 데이터 집합의 메모리 효율적인 통계 분석을 위해 t-digest로 분위수와 백분위수 추정하기

t-digest 객체는 순위로 쿼리하는 것과 같은 여러 다른 관련 명령도
지원합니다. 자세한 내용은
[t-digest](../../data-types/probabilistic/t-digest.md)
레퍼런스를 참고하세요.

### 순위

[Top-K](../../data-types/probabilistic/top-k.md)
객체는 데이터 스트림에서 레이블이 있는 여러 항목의 순위를 빈도에
따라 추정합니다. 예를 들어 웹사이트에서 가장 자주 접근한 상위 10개
페이지나 가장 인기 있는 상위 5개 판매 항목을 추적하는 데
사용할 수 있습니다.

아래 예제는 상위 세 개의 항목을 추적하는(`topk().reserve()` 메서드의
두 번째 매개변수) Top-K 객체에 여러 항목을 추가합니다. 또한
상위 *k*개 항목을 나열하고 주어진 항목이 목록에 있는지 쿼리하는
방법도 보여 줍니다. Top-K 명령에 접근하려면 `topk()` 메서드를
사용해야 한다는 점에 유의하세요.

```python
# The `reserve()` method creates the Top-K object with
# the given key. The parameters are the number of items
# in the ranking and values for `width`, `depth`, and
# `decay`, described in the Top-K reference page.
res31 = r.topk().reserve("top_3_songs", 3, 7, 8, 0.9)
print(res31)  # >>> True

# The parameters for `incrby()` are two lists. The count
# for each item in the first list is incremented by the
# value at the same index in the second list.
res32 = r.topk().incrby(
    "top_3_songs",
    [
        "Starfish Trooper",
        "Only one more time",
        "Rock me, Handel",
        "How will anyone know?",
        "Average lover",
        "Road to everywhere"
    ],
    [
        3000,
        1850,
        1325,
        3890,
        4098,
        770
    ]
)
print(res32)
# >>> [None, None, None, 'Rock me, Handel', 'Only one more time', None]

res33 = r.topk().list("top_3_songs")
print(res33)
# >>> ['Average lover', 'How will anyone know?', 'Starfish Trooper']

res34 = r.topk().query(
    "top_3_songs", "Starfish Trooper", "Road to everywhere"
)
print(res34)  # >>> [1, 0]
```

기초: 모든 항목을 저장하지 않고 효율적으로 순위를 매기기 위해 Top-K로 데이터 스트림에서 가장 빈번한 상위 K개 항목 추적하기
