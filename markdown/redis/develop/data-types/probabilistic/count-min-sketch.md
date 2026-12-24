<!-- 원문: https://redis.io/docs/latest/develop/data-types/probabilistic/count-min-sketch/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 카운트-민 스케치

카운트-민 스케치는 데이터 스트림에서 요소의 빈도를 추정하는 확률적 데이터 구조입니다.

??? note "Count-min sketch 명령 요약(명령 6개)"

    [레퍼런스 보기](https://redis.io/docs/latest/commands/?group=cms)

    - [`CMS.INCRBY`](https://redis.io/docs/latest/commands/cms.incrby/) (v2.0.0): 항목 하나 이상의 개수를 increment만큼 증가시킵니다. 음수일 수 있습니다
    - [`CMS.INFO`](https://redis.io/docs/latest/commands/cms.info/) (v2.0.0): 스케치의 정보를 반환합니다
    - [`CMS.INITBYDIM`](https://redis.io/docs/latest/commands/cms.initbydim/) (v2.0.0): 사용자가 지정한 크기로 Count-Min Sketch를 초기화합니다
    - [`CMS.INITBYPROB`](https://redis.io/docs/latest/commands/cms.initbyprob/) (v2.0.0): 요청한 허용 오차를 수용하도록 Count-Min Sketch를 초기화합니다.
    - [`CMS.MERGE`](https://redis.io/docs/latest/commands/cms.merge/) (v2.0.0): 여러 스케치를 하나의 스케치로 병합합니다
    - [`CMS.QUERY`](https://redis.io/docs/latest/commands/cms.query/) (v2.0.0): 스케치에 있는 항목 하나 이상의 개수를 반환합니다

카운트-민 스케치(Count-Min Sketch)는 데이터 스트림에서 이벤트/요소의 빈도를 추정하는 데 사용할 수 있는 Redis Open Source의 확률적 데이터 구조입니다.

충돌 때문에 일부 이벤트를 더 많이 세는 대가로 선형보다 작은 공간을 사용합니다. 이벤트/요소의 스트림을 소비하면서 빈도의 추정 카운터를 유지합니다.

카운트-민 스케치의 결과 중 (error_rate로 결정되는) 특정 임계값보다 낮은 값은 무시해야 하며 때로는 0으로 근사해야 한다는 점을 아는 것이 매우 중요합니다. 따라서 카운트-민 스케치는 스트림에서 요소의 빈도를 세는 데이터 구조이지만 큰 개수에만 유용합니다. 매우 작은 개수는 잡음으로 보고 무시해야 합니다.

## 사용 사례

**제품(소매, 온라인 상점)**

이 애플리케이션은 다음 질문에 답합니다. (특정 날짜에) 제품의 판매량은 얼마였는가?

하루(기간)마다 카운트-민 스케치를 하나씩 만들어 사용합니다. 모든 제품 판매가 CMS에 들어갑니다. CMS는 판매에 가장 크게 기여하는 제품에 대해 꽤 정확한 결과를 제공합니다. 전체 판매에서 비율이 낮은 제품은 무시됩니다.

## 예제

99.8%(0.998)의 확실성으로 0.1%(0.001)의 오류율을 선택한다고 가정합니다. 이는 오류 확률이 0.2%(0.002)라는 뜻입니다. 스케치는 오류를 추가한 모든 요소의 전체 개수의 0.1% 이내로 유지하려고 합니다. 오류가 이를 넘을 가능성은 0.2%이며, 예를 들어 임계값 아래의 요소가 임계값 위의 요소와 겹치는 경우입니다. CMS에 항목을 몇 개 추가하고 빈도를 평가할 때는, 다른 확률적 데이터 구조에서도 보았듯이 이렇게 작은 표본에서는 충돌이 드물다는 점을 기억하세요.

=== "redis-cli"

    ```text
    > CMS.INITBYPROB bikes:profit 0.001 0.002
    OK
    > CMS.INCRBY bikes:profit "Smokey Mountain Striker" 100
    1) (integer) 100
    > CMS.INCRBY bikes:profit "Rocky Mountain Racer" 200 "Cloudy City Cruiser" 150
    1) (integer) 200
    2) (integer) 150
    > CMS.QUERY bikes:profit "Smokey Mountain Striker" "Rocky Mountain Racer" "Cloudy City Cruiser" "Terrible Bike Name"
    1) (integer) 100
    2) (integer) 200
    3) (integer) 150
    4) (integer) 0
    > CMS.INFO bikes:profit
    1) width
    2) (integer) 2000
    3) depth
    4) (integer) 9
    5) count
    6) (integer) 450
    ```

=== "Python"

    ```python
    res1 = r.cms().initbyprob("bikes:profit", 0.001, 0.002)
    print(res1)  # >>> True

    res2 = r.cms().incrby("bikes:profit", ["Smoky Mountain Striker"], [100])
    print(res2)  # >>> [100]

    res3 = r.cms().incrby(
        "bikes:profit", ["Rocky Mountain Racer", "Cloudy City Cruiser"], [200, 150]
    )
    print(res3)  # >>> [200, 150]

    res4 = r.cms().query("bikes:profit", "Smoky Mountain Striker")
    print(res4)  # >>> [100]

    res5 = r.cms().info("bikes:profit")
    print(res5.width, res5.depth, res5.count)  # >>> 2000 9 450
    ```

카운트-민 스케치 연산: 데이터 스트림에서 요소의 빈도를 추정해야 할 때 CMS.INITBYPROB으로 스케치를 만들고, CMS.INCRBY로 요소 개수를 증가시키고, CMS.QUERY로 빈도를 추정하고, CMS.INFO로 스케치 속성 살펴보기

##### 예제 1:

각각의 개수가 약 500인 요소 1000개가 균등 분포를 이룬다면 임계값은 500이 됩니다.

```
threshold = error * total_count  = 0.001 * (1000*500) = 500
```

이는 CMS가 균등 분포 스트림의 빈도를 세기에 가장 좋은 데이터 구조는 아닐 수 있음을 보여 줍니다.
오류를 0.01%로 줄여 보겠습니다.

```
threshold = error * total_count  = 0.0001 * (1000*500) = 100
```

이 임계값은 더 받아들일 만해 보이지만, 더 큰 스케치 너비 `w = 2/error = 20 000`이 필요하고 그 결과 더 많은 메모리가 필요하다는 뜻입니다.

##### 예제 2:

다른 예로 요소가 1000개인 정규(가우스) 분포를 상상해 봅시다. 그중 800개는 개수 합계가 400K(평균 개수 500)이고 200개는 훨씬 큰 개수 합계 1.6M(평균 개수 8000)을 가져 헤비 히터(코끼리 흐름)가 됩니다. 요소 1000개를 모두 스케치에 "채운" 뒤의 임계값은 다음과 같습니다.

```
threshold = error * total_count = 0.001 * 2M = 2000
```

이 임계값은 두 평균 개수 500과 8000 사이에 넉넉히 자리 잡은 것으로 보이므로 처음 선택한 오류율이 이 경우에 잘 동작할 것입니다.

## 크기 정하기

카운트-민 스케치는 여러 면에서 블룸 필터와 비슷하지만 크기 산정은 훨씬 복잡합니다. 초기화 명령은 크기 매개변수를 두 개만 받지만, 쓸 만한 스케치를 만들려면 이를 철저히 이해해야 합니다.

```
CMS.INITBYPROB key error probability
```

### 1. 오류

`error` 매개변수는 스케치의 너비 `w`를 결정하고, 확률은 해시 함수의 수(깊이 `d`)를 결정합니다. 선택한 오류율은 스케치의 결과를 신뢰할 수 있는 임계값을 결정합니다. 상관관계는 다음과 같습니다.

```
threshold = error * total_count 
```

또는

```
error = threshold/total_count
```

여기서 `total_count`는 모든 요소의 개수 합계로, [`CMS.INFO`](https://redis.io/docs/latest/commands/cms.info) 명령 결과의 `count` 키에서 얻을 수 있습니다. 이 값은 물론 동적이어서 스케치에서 증가가 일어날 때마다 바뀝니다. 만드는 시점에는 스케치에서 예상되는 평균 개수와 평균 요소 수의 곱으로 `total_count` 비율을 근사할 수 있습니다.

임계값은 필터의 전체 개수의 함수이므로 개수가 늘어나면 함께 커진다는 점에 유의해야 합니다. 하지만 전체 개수를 알면 언제나 임계값을 동적으로 계산할 수 있습니다. 결과가 임계값보다 낮으면 버릴 수 있습니다.

### 2. 확률

이 데이터 구조에서 `probability`는 개수가 임계값보다 낮은 요소가 모든 스케치/깊이에서 개수가 임계값보다 높은 요소와 충돌하여, 자신의 최소 개수 대신 자주 나타나는 요소의 최소 개수를 반환할 가능성을 나타냅니다.

## 성능

CMS에서 요소를 추가, 업데이트, 쿼리하는 작업의 시간 복잡도는 O(1)입니다.

## 학술 자료

- [An Improved Data Stream Summary: The Count-Min Sketch and its Applications](https://web.archive.org/web/20260709152436/http://dimacs.rutgers.edu/~graham/pubs/papers/cm-full.pdf)

## 참고 자료

- [Count-Min Sketch: The Art and Science of Estimating Stuff](https://redis.com/blog/count-min-sketch-the-art-and-science-of-estimating-stuff/)
