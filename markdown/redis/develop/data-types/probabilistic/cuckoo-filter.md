<!-- 원문: https://redis.io/docs/latest/develop/data-types/probabilistic/cuckoo-filter/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 쿠쿠 필터

쿠쿠 필터는 집합에 요소가 있는지 확인하는 확률적 데이터 구조입니다

??? note "쿠쿠 필터 명령 요약(명령 14개)"

    [레퍼런스 보기](https://redis.io/docs/latest/commands/?group=cf)

    - [`CF.ADD`](https://redis.io/docs/latest/commands/cf.add/) (v1.0.0): 쿠쿠 필터에 항목을 추가합니다
    - [`CF.ADDNX`](https://redis.io/docs/latest/commands/cf.addnx/) (v1.0.0): 항목이 이전에 없었으면 쿠쿠 필터에 추가합니다.
    - [`CF.COMPACT`](https://redis.io/docs/latest/commands/cf.compact/) (v2.2.0): 항목을 앞쪽 하위 필터로 옮겨 쿠쿠 필터를 압축합니다
    - [`CF.COUNT`](https://redis.io/docs/latest/commands/cf.count/) (v1.0.0): 쿠쿠 필터에 항목이 있을 수 있는 횟수를 반환합니다
    - [`CF.DEBUG`](https://redis.io/docs/latest/commands/cf.debug/) (v1.0.0): 쿠쿠 필터의 내부 디버그 정보를 반환합니다
    - [`CF.DEL`](https://redis.io/docs/latest/commands/cf.del/) (v1.0.0): 쿠쿠 필터에서 항목을 삭제합니다
    - [`CF.EXISTS`](https://redis.io/docs/latest/commands/cf.exists/) (v1.0.0): 쿠쿠 필터에 항목이 하나 이상 있는지 확인합니다
    - [`CF.INFO`](https://redis.io/docs/latest/commands/cf.info/) (v1.0.0): 쿠쿠 필터의 정보를 반환합니다
    - [`CF.INSERT`](https://redis.io/docs/latest/commands/cf.insert/) (v1.0.0): 쿠쿠 필터에 항목을 하나 이상 추가합니다. 필터가 없으면 만듭니다
    - [`CF.INSERTNX`](https://redis.io/docs/latest/commands/cf.insertnx/) (v1.0.0): 항목이 이전에 없었으면 쿠쿠 필터에 하나 이상 추가합니다. 필터가 없으면 만듭니다
    - [`CF.LOADCHUNK`](https://redis.io/docs/latest/commands/cf.loadchunk/) (v1.0.0): 이전에 SCANDUMP로 저장한 필터를 복원합니다
    - [`CF.MEXISTS`](https://redis.io/docs/latest/commands/cf.mexists/) (v1.0.0): 쿠쿠 필터에 항목이 하나 이상 있는지 확인합니다
    - [`CF.RESERVE`](https://redis.io/docs/latest/commands/cf.reserve/) (v1.0.0): 새 쿠쿠 필터를 만듭니다
    - [`CF.SCANDUMP`](https://redis.io/docs/latest/commands/cf.scandump/) (v1.0.0): 블룸 필터의 점진적 저장을 시작합니다

쿠쿠 필터는 블룸 필터와 마찬가지로 Redis Open Source의 확률적 데이터 구조입니다. 매우 빠르고 공간 효율적인 방식으로 어떤 요소가 집합에 있는지 확인할 수 있게 해 주며, 삭제도 허용하고 일부 상황에서는 블룸 필터보다 나은 성능을 보입니다.

블룸 필터는 해시 함수가 정한 위치의 비트를 뒤집은 비트 배열이지만, 쿠쿠 필터는 버킷의 배열이며 두 해시 함수가 정한 위치의 버킷 중 하나에 값의 지문을 저장합니다. 항목 `x`의 소속 여부 쿼리는 가능한 버킷에서 `x`의 지문을 찾고, 같은 지문이 있으면 true를 반환합니다. 쿠쿠 필터의 지문 크기는 거짓 양성률을 직접 결정합니다.

## 사용 사례

**타기팅 광고 캠페인(광고, 소매)**

이 애플리케이션은 다음 질문에 답합니다. 사용자가 이 캠페인에 이미 가입했는가?

캠페인마다 쿠쿠 필터를 사용하고 대상 사용자의 ID로 채웁니다. 방문할 때마다 사용자 ID를 쿠쿠 필터 중 하나와 대조합니다.

- 있으면 사용자는 캠페인에 가입하지 않은 것입니다. 광고를 표시합니다.
- 사용자가 광고를 클릭하고 가입하면 그 쿠쿠 필터에서 사용자 ID를 제거합니다.
- 없으면 사용자는 그 캠페인에 가입한 것입니다. 다음 광고/쿠쿠 필터를 시도합니다.

**할인 코드/쿠폰 검증(소매, 온라인 상점)**

이 애플리케이션은 다음 질문에 답합니다. 이 할인 코드/쿠폰이 이미 사용되었는가?

모든 할인 코드/쿠폰으로 채운 쿠쿠 필터를 사용합니다. 시도할 때마다 입력된 코드를 필터와 대조합니다.

- 없으면 유효하지 않은 쿠폰입니다.
- 있으면 유효한 쿠폰일 수 있습니다. 주 데이터베이스를 확인합니다. 유효하면 `used`로 처리하여 쿠쿠 필터에서 제거합니다.

참고> 이 두 가지 외에도 쿠쿠 필터는 블룸 필터의 모든 사용 사례에 아주 잘 맞습니다.

## 예제

> 초기 용량이 1,000개 항목인 빈 쿠쿠 필터를 만들고, 항목을 추가하고, 존재 여부를 확인하고, 제거하는 방법을 배웁니다. 필터가 없으면 [`CF.ADD`](https://redis.io/docs/latest/commands/cf.add) 명령이 새 필터를 만들 수 있지만 필요에 맞는 최적의 크기가 아닐 수 있습니다. [`CF.RESERVE`](https://redis.io/docs/latest/commands/cf.reserve/) 명령을 사용해 원하는 용량으로 필터를 설정하는 것이 좋습니다.

=== "redis-cli"

    ```text
    > CF.RESERVE bikes:models 1000
    OK
    > CF.ADD bikes:models "Smoky Mountain Striker"
    (integer) 1
    > CF.EXISTS bikes:models "Smoky Mountain Striker"
    (integer) 1
    > CF.EXISTS bikes:models "Terrible Bike Name"
    (integer) 0
    > CF.DEL bikes:models "Smoky Mountain Striker"
    (integer) 1
    ```

=== "Python"

    ```python
    res1 = r.cf().reserve("bikes:models", 1000000)
    print(res1)  # >>> True

    res2 = r.cf().add("bikes:models", "Smoky Mountain Striker")
    print(res2)  # >>> 1

    res3 = r.cf().exists("bikes:models", "Smoky Mountain Striker")
    print(res3)  # >>> 1

    res4 = r.cf().exists("bikes:models", "Terrible Bike Name")
    print(res4)  # >>> 0

    res5 = r.cf().delete("bikes:models", "Smoky Mountain Striker")
    print(res5)  # >>> 1
    ```

쿠쿠 필터 연산: 삭제를 지원하는 공간 효율적인 확률적 집합 소속 검사가 필요할 때 CF.RESERVE로 필터를 만들고, CF.ADD로 항목을 추가하고, CF.EXISTS로 소속 여부를 확인하고, CF.DEL로 항목 제거하기

## 블룸 필터와 쿠쿠 필터 비교

블룸 필터는 일반적으로 항목을 삽입할 때 성능과 확장성이 더 좋습니다(따라서 데이터셋에 항목을 자주 추가한다면 블룸 필터가 이상적일 수 있습니다). 쿠쿠 필터는 확인 연산이 더 빠르며 삭제도 허용합니다.

## 쿠쿠 필터 크기 정하기

쿠쿠 필터의 주요 매개변수와 특성은 다음과 같습니다.

- `p` 목표 거짓 양성률
- `f` 비트 단위 지문 길이
- `α` 채움률 또는 적재율(0≤α≤1)
- `b` 버킷당 엔트리 수
- `m` 버킷 수
- `n` 항목 수
- `C` 항목당 평균 비트 수

먼저 쿠쿠 필터 버킷은 여러 엔트리를 가질 수 있고 각 엔트리는 지문 하나를 저장한다는 점을 떠올려 봅시다. 모든 엔트리가 지문으로 채워지면 새 요소를 저장할 빈 슬롯이 없어지고 필터는 가득 찬 것으로 선언됩니다. 따라서 쿠쿠 필터의 일정 비율은 항상 비워 두어야 합니다.
그 결과 항목의 "실제" 메모리 비용에는 지문 크기 외에 이 오버헤드도 포함해야 합니다. `α`가 적재율(지문 크기 / 전체 필터 크기)이고 `f`가 엔트리의 비트 수라면 상각 공간 비용은 `f/α bits`입니다.

새 필터를 초기화할 때 용량과 버킷 크기를 선택해야 합니다.

```
CF.RESERVE {key} {capacity} [BUCKETSIZE bucketSize] [MAXITERATIONS maxIterations]
[EXPANSION expansion]
```

### 용량 선택하기(`capacity`)

쿠쿠 필터의 용량은 다음과 같이 계산합니다.

```
capacity = n*f/α
```

여기서 `n`은 필터에 들어갈 것으로 예상하는 요소 수, `f`는 `8`로 설정된 비트 단위 지문 길이, `α`는 채움률입니다. 따라서 필터 용량을 구하려면 먼저 채움률을 선택해야 합니다. 채움률은 데이터의 밀도와 메모리를 결정합니다.
용량은 다음 "2의 거듭제곱(2<sup>n</sup>)" 수로 올림됩니다.

> 쿠쿠 필터에 반복되는 항목을 삽입하면 여러 번 추가하려고 시도하므로 필터가 가득 차게 된다는 점에 유의하세요

쿠쿠 필터의 동작 방식 때문에 필터는 용량에 도달하기 전에 스스로 가득 찼다고 선언할 가능성이 높습니다. 따라서 채움률은 100%에 도달하지 못할 가능성이 큽니다.

### 버킷 크기 선택하기(`BUCKETSIZE`)

각 버킷의 항목 수입니다. 버킷 크기 값이 클수록 채움률이 좋아지지만 오류율도 높아지고 성능이 약간 느려집니다.

```
error_rate = (buckets * hash_functions)/2^fingerprint_size = (buckets*2)/256
```

버킷 크기로 1을 사용하면 채움률은 55%이고 거짓 양성 오류율은 2/256 ≈ 0.78%이며, **이것이 달성할 수 있는 최소 거짓 양성률입니다**. 버킷이 커지면 오류율이 선형으로 증가하지만 필터의 채움률은 개선됩니다. 예를 들어 버킷 크기 3은 2.34%의 오류율과 80%의 채움률을 냅니다. 버킷 크기 4는 3.12%의 오류율과 95%의 채움률을 냅니다.

### 확장 계수 선택하기(`EXPANSION`)

필터가 스스로 가득 찼다고 선언하면 성능 저하와 오류율 증가를 대가로 하위 필터를 추가로 생성하여 자동으로 확장됩니다. 새 하위 필터는 이전 하위 필터의 크기에 `EXPANSION`(필터를 만들 때 선택)을 곱한 크기로 만들어집니다. 버킷 크기와 마찬가지로 추가 하위 필터는 오류율을 선형으로 증가시킵니다(전체 오류는 모든 하위 필터 오류의 합입니다). 새 하위 필터의 크기는 마지막 하위 필터의 크기에 확장 값을 곱한 값이라는 점을 꼭 염두에 두어야 합니다. 언젠가 확장해야 할 것을 안다면 더 큰 확장 값을 선택하는 것이 좋습니다. 기본값은 [`cf-expansion-factor`](configuration.md#cf-expansion-factor)입니다.

"어차피 확장할 것을 아는데 왜 확장률이 높은 작은 필터를 만들어야 하지?"라는 의문이 들 수 있습니다. 답은 많은 필터(예: 사용자별 또는 제품별 필터)를 유지해야 하고 그중 대부분은 작게 유지되지만 활동이 많은 일부는 확장해야 하는 경우를 위해서입니다.

확장 계수는 다음 "2의 거듭제곱(2<sup>n</sup>)" 수로 올림됩니다.

### 최대 반복 횟수 선택하기(`MAXITERATIONS`)

`MAXITERATIONS`는 들어오는 지문을 넣을 슬롯을 찾으려고 시도하는 횟수를 정합니다. 필터가 가득 차면 큰 MAXITERATIONS 값은 삽입을 느리게 합니다. 기본값은 [`cf-max-iterations`](configuration.md#cf-max-iterations)입니다.

### 흥미로운 사실:

- 이전 하위 필터의 사용하지 않은 용량은 가능하면 자동으로 사용됩니다.
- 필터는 최대 [`cf-max-expansions`](configuration.md#cf-max-expansions)번까지 커질 수 있습니다.
- 다시 만드는 대신 항목을 삭제하여 필터 한도 안에 머물 수 있습니다.
- 같은 요소를 여러 번 추가하면 여러 엔트리가 만들어져 필터가 채워집니다.

## 성능

쿠쿠 필터에 요소를 추가하는 작업의 시간 복잡도는 O(1)입니다.

마찬가지로 요소를 확인하는 작업과 삭제하는 작업의 시간 복잡도도 O(1)입니다.

## 학술 자료

- [Cuckoo Filter: Practically Better Than Bloom](https://www.cs.cmu.edu/~dga/papers/cuckoo-conext2014.pdf)
