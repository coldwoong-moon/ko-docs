<!-- 원문: https://redis.io/docs/latest/develop/data-types/probabilistic/t-digest/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# t-digest

t-digest는 데이터 스트림의 백분위수를 추정할 수 있게 해 주는 확률적 데이터 구조입니다.

??? note "t-digest 명령 요약(명령 14개)"

    [레퍼런스 보기](https://redis.io/docs/latest/commands/?group=tdigest)

    - [`TDIGEST.ADD`](https://redis.io/docs/latest/commands/tdigest.add/) (v2.4.0): t-digest 스케치에 관측값을 하나 이상 추가합니다
    - [`TDIGEST.BYRANK`](https://redis.io/docs/latest/commands/tdigest.byrank/) (v2.4.0): 입력 순위마다 그 순위에 해당하는 값(부동소수점)의 추정치를 반환합니다
    - [`TDIGEST.BYREVRANK`](https://redis.io/docs/latest/commands/tdigest.byrevrank/) (v2.4.0): 입력 역순위마다 그 역순위에 해당하는 값(부동소수점)의 추정치를 반환합니다
    - [`TDIGEST.CDF`](https://redis.io/docs/latest/commands/tdigest.cdf/) (v2.4.0): 입력 값마다 (주어진 값보다 작은 관측값 + 주어진 값과 같은 관측값의 절반)의 부동소수점 비율 추정치를 반환합니다. 한 번의 호출로 여러 비율을 가져올 수 있습니다.
    - [`TDIGEST.CREATE`](https://redis.io/docs/latest/commands/tdigest.create/) (v2.4.0): 메모리를 할당하고 새 t-digest 스케치를 초기화합니다
    - [`TDIGEST.INFO`](https://redis.io/docs/latest/commands/tdigest.info/) (v2.4.0): t-digest 스케치의 정보와 통계를 반환합니다
    - [`TDIGEST.MAX`](https://redis.io/docs/latest/commands/tdigest.max/) (v2.4.0): t-digest 스케치에서 최대 관측값을 반환합니다
    - [`TDIGEST.MERGE`](https://redis.io/docs/latest/commands/tdigest.merge/) (v2.4.0): 여러 t-digest 스케치를 하나의 스케치로 병합합니다
    - [`TDIGEST.MIN`](https://redis.io/docs/latest/commands/tdigest.min/) (v2.4.0): t-digest 스케치에서 최소 관측값을 반환합니다
    - [`TDIGEST.QUANTILE`](https://redis.io/docs/latest/commands/tdigest.quantile/) (v2.4.0): 입력 비율마다 관측값의 주어진 비율보다 작은 값(부동소수점)의 추정치를 반환합니다
    - [`TDIGEST.RANK`](https://redis.io/docs/latest/commands/tdigest.rank/) (v2.4.0): 입력 값(부동소수점)마다 값의 추정 순위(스케치에서 값보다 작은 관측값의 수 + 값과 같은 관측값 수의 절반)를 반환합니다
    - [`TDIGEST.RESET`](https://redis.io/docs/latest/commands/tdigest.reset/) (v2.4.0): t-digest 스케치를 재설정합니다. 스케치를 비우고 다시 초기화합니다.
    - [`TDIGEST.REVRANK`](https://redis.io/docs/latest/commands/tdigest.revrank/) (v2.4.0): 입력 값(부동소수점)마다 값의 추정 역순위(스케치에서 값보다 큰 관측값의 수 + 값과 같은 관측값 수의 절반)를 반환합니다
    - [`TDIGEST.TRIMMED_MEAN`](https://redis.io/docs/latest/commands/tdigest.trimmed_mean/) (v2.4.0): 하한과 상한 컷오프 분위수 밖의 관측값을 제외하고 스케치에서 평균값의 추정치를 반환합니다

t-digest는 간결한 스케치를 사용해 데이터 스트림이나 큰 데이터셋에서 백분위수를 추정하는 Redis Open Source의 스케치 데이터 구조입니다.

다음과 같은 질문에 답할 수 있습니다.

- 데이터 스트림에서 주어진 값보다 작은 값의 비율은 얼마인가?
- 데이터 스트림에서 주어진 값보다 작은 값은 몇 개인가?
- 데이터 스트림 값의 *p*퍼센트보다 작은 값 중 가장 큰 값은 무엇인가?(p 백분위수 값은 무엇인가?)

## t-digest란?

t-digest는 집합의 모든 데이터 포인트를 저장하고 정렬하지 않고도 백분위 지점을 추정하는 데이터 구조입니다. 예를 들어 "데이터베이스 작업 99%의 평균 지연 시간은 얼마인가?"라는 질문에 답하려면 모든 사용자의 평균 지연 시간을 저장하고, 값을 정렬하고, 마지막 1%를 잘라 낸 다음에야 나머지 전체의 평균값을 구할 수 있습니다. 이런 과정은 값을 정렬하는 데 필요한 처리뿐 아니라 저장하는 데 필요한 공간 측면에서도 비용이 큽니다. t-digest가 해결하는 문제가 바로 이것입니다.

t-digest는 절사 평균처럼 백분위수와 관련된 다른 값을 추정하는 데도 사용할 수 있습니다.

> **절사 평균**은 하위 및 상위 컷오프 백분위수 밖의 관측값을 제외한 스케치의 평균값입니다. 예를 들어 0.1 절사 평균은 값의 하위 10%와 상위 10%를 제외한 스케치의 평균값입니다.

## 사용 사례

**하드웨어/소프트웨어 모니터링**

온라인 서버의 응답 지연 시간을 측정하고 다음을 쿼리하려고 합니다.

- 측정된 지연 시간의 50, 90, 99 백분위수는 얼마인가?

- 측정된 지연 시간 중 25밀리초 미만인 비율은 얼마인가?

- 이상값을 무시한 평균 지연 시간은 얼마인가? 또는 10 백분위수와 90 백분위수 사이의 평균 지연 시간은 얼마인가?

**온라인 게임**

수백만 명이 온라인 게임 플랫폼에서 게임을 하고 있으며 각 플레이어에게 다음 정보를 제공하려고 합니다.

- 내 점수는 플레이된 게임 세션의 x퍼센트보다 높습니다.

- 나보다 높은 점수를 얻은 게임 세션이 약 y개 있었습니다.

- 플레이된 게임의 90%보다 높은 점수를 얻으려면 점수가 z여야 합니다.

**네트워크 트래픽 모니터링**

네트워크에서 매초 전송되는 IP 패킷을 측정하고 다음과 같은 질문으로 서비스 거부 공격을 감지하려고 합니다.

- 지난 1초 동안의 패킷 수가 이전에 관측된 값의 99%를 넘는가?

- *정상적인* 네트워크 조건에서 패킷이 몇 개나 보일 것으로 예상되는가?
    (답: x와 y 사이. 여기서 x는 1 백분위수, y는 99 백분위수를 나타냅니다.)

**예측 유지 보수**

- 측정된 매개변수(소음 수준, 전류 소비 등)가 불규칙했는가?([1 백분위수...99 백분위수] 범위를 벗어났는가?)

- 알림을 어떤 값으로 설정해야 하는가?

## 예제

다음 예제에서는 압축이 100인 t-digest를 만들고 항목을 추가합니다. `COMPRESSION` 인수는 정확도와 메모리 사용량 사이의 절충을 지정하는 데 사용합니다. 기본값은 100입니다. 값이 클수록 정확도가 높아집니다. 참고: 일부 다른 확률적 데이터 구조와 달리 [`TDIGEST.ADD`](https://redis.io/docs/latest/commands/tdigest.add) 명령은 키가 없을 때 새 구조를 만들지 않습니다.

=== "redis-cli"

    ```text
    > TDIGEST.CREATE bikes:sales COMPRESSION 100
    OK
    > TDIGEST.ADD bikes:sales 21
    OK
    > TDIGEST.ADD bikes:sales 150 95 75 34
    OK
    ```

=== "Python"

    ```python
    res1 = r.tdigest().create("bikes:sales", 100)
    print(res1)  # >>> True

    res2 = r.tdigest().add("bikes:sales", [21])
    print(res2)  # >>> OK

    res3 = r.tdigest().add("bikes:sales", [150, 95, 75, 34])
    print(res3)  # >>> OK
    ```

t-digest 생성과 데이터 추가: 백분위수 추정 데이터 구조를 만들어야 할 때 TDIGEST.CREATE로 스케치를 초기화하고 TDIGEST.ADD로 값 삽입하기

새 관측값을 사용할 수 있을 때마다 [TDIGEST.ADD](https://redis.io/docs/latest/commands/tdigest.add)를 반복해서 호출할 수 있습니다

#### 값으로 비율 또는 순위 추정하기

t-digest의 또 다른 유용한 기능은 CDF(순위의 정의)로, 특정 값보다 작거나 같은 관측값의 비율을 알려 줍니다. 이 명령은 "*값이 X 이하인 관측값의 비율은 얼마인가*" 같은 질문에 답하는 데 매우 유용합니다.

> 더 정확히 말하면 [`TDIGEST.CDF`](https://redis.io/docs/latest/commands/tdigest.cdf)는 스케치에서 X보다 작은 관측값에 X와 같은 관측값 수의 절반을 더한 것의 추정 비율을 반환합니다. 매우 비슷한 [`TDIGEST.RANK`](https://redis.io/docs/latest/commands/tdigest.rank) 명령도 사용할 수 있습니다. 이 명령은 비율 대신 값의 *추정* 순위를 반환합니다. [`TDIGEST.RANK`](https://redis.io/docs/latest/commands/tdigest.rank) 명령은 가변 인수도 받으므로 명령 하나로 하나 이상의 값에 대한 추정치를 가져올 수 있습니다.

예를 들어 보겠습니다. 자전거 선수들의 나이 집합이 있을 때 "50세보다 어린 자전거 선수의 비율은 얼마인가?" 같은 질문을 할 수 있습니다.

=== "redis-cli"

    ```text
    > TDIGEST.CREATE racer_ages
    OK
    > TDIGEST.ADD racer_ages 45.88 44.2 58.03 19.76 39.84 69.28 50.97 25.41 19.27 85.71 42.63
    OK
    > TDIGEST.CDF racer_ages 50
    1) "0.6363636363636364"
    > TDIGEST.RANK racer_ages 50
    1) (integer) 7
    > TDIGEST.RANK racer_ages 50 40
    1) (integer) 7
    2) (integer) 4
    ```

=== "Python"

    ```python
    res4 = r.tdigest().create("racer_ages")
    print(res4)  # >>> True

    res5 = r.tdigest().add(
        "racer_ages",
        [
            45.88,
            44.2,
            58.03,
            19.76,
            39.84,
            69.28,
            50.97,
            25.41,
            19.27,
            85.71,
            42.63,
        ],
    )
    print(res5)  # >>> OK

    res6 = r.tdigest().rank("racer_ages", 50)
    print(res6)  # >>> [7]

    res7 = r.tdigest().rank("racer_ages", 50, 40)
    print(res7)  # >>> [7, 4]
    ```

백분위 순위 추정: 백분위 위치를 알아야 할 때 TDIGEST.CDF로 임계값보다 작은 값의 비율을 추정하고 TDIGEST.RANK로 값의 순위 추정하기

마지막으로 `TDIGEST.REVRANK key value...`는 [TDIGEST.RANK](https://redis.io/docs/latest/commands/tdigest.rank)와 비슷하지만 각 입력값에 대해 (주어진 값보다 큰 관측값 + 주어진 값과 같은 관측값의 절반)의 수를 추정하여 반환합니다.

#### 비율 또는 순위로 값 추정하기

`TDIGEST.QUANTILE key fraction...`은 각 입력 비율에 대해 관측값의 주어진 비율보다 작은 값(부동소수점)의 추정치를 반환합니다. `TDIGEST.BYRANK key rank...`는 각 입력 순위에 대해 그 순위를 가진 값(부동소수점)의 추정치를 반환합니다.

=== "redis-cli"

    ```text
    > TDIGEST.QUANTILE racer_ages .5
    1) "44.2"
    > TDIGEST.BYRANK racer_ages 4
    1) "42.63"
    ```

=== "Python"

    ```python
    res8 = r.tdigest().quantile("racer_ages", 0.5)
    print(res8)  # >>> [44.2]

    res9 = r.tdigest().byrank("racer_ages", 4)
    print(res9)  # >>> [42.63]
    ```

분위수와 순위 값 추정: 스케치에서 백분위수 값을 가져와야 할 때 TDIGEST.QUANTILE로 특정 백분위수의 값을 찾고 TDIGEST.BYRANK로 순위별 값 찾기

`TDIGEST.BYREVRANK key rank...`는 각 입력 **역순위**에 대해 그 역순위를 가진 **값**(부동소수점)의 추정치를 반환합니다.

#### 절사 평균 추정하기

지정한 비율 사이의 평균값 추정치를 가져오려면 `TDIGEST.TRIMMED_MEAN key lowFraction highFraction`을 사용합니다.

이는 이상값을 무시하고 평균값을 계산할 때 특히 유용합니다. 예를 들어 20 백분위수와 80 백분위수 사이의 평균값을 계산할 수 있습니다.

#### 스케치 병합하기

때로는 스케치를 병합하는 것이 유용합니다. 예를 들어 서버 3대의 지연 시간을 측정했고 모든 서버를 합친 90%, 95%, 99% 지연 시간을 계산하려 한다고 가정해 봅시다.

`TDIGEST.MERGE destKey numKeys sourceKey... [COMPRESSION compression] [OVERRIDE]`는 여러 스케치를 하나의 스케치로 병합합니다.

`destKey`가 없으면 새 스케치가 만들어집니다.

`destKey`가 기존 스케치이면 그 값이 원본 키의 값과 병합됩니다. 대상 키의 내용을 덮어쓰려면 `OVERRIDE`를 사용합니다.

#### 스케치 정보 가져오기

스케치의 최솟값과 최댓값을 가져오려면 각각 [`TDIGEST.MIN`](https://redis.io/docs/latest/commands/tdigest.min)과 [`TDIGEST.MAX`](https://redis.io/docs/latest/commands/tdigest.max)를 사용합니다.

=== "redis-cli"

    ```text
    > TDIGEST.MIN racer_ages
    "19.27"
    > TDIGEST.MAX racer_ages
    "85.71"
    ```

=== "Python"

    ```python
    res10 = r.tdigest().min("racer_ages")
    print(res10)  # >>> 19.27

    res11 = r.tdigest().max("racer_ages")
    print(res11)  # >>> 85.71
    ```

스케치 메타데이터 가져오기: 데이터의 경계를 살펴봐야 할 때 TDIGEST.MIN과 TDIGEST.MAX로 스케치의 최솟값과 최댓값 가져오기

스케치가 비어 있으면 둘 다 `nan`을 반환합니다.

두 명령 모두 정확한 결과를 반환하며, 각각 `TDIGEST.BYRANK racer_ages 0`과 `TDIGEST.BYREVRANK racer_ages 0`과 같습니다.

스케치에 대한 추가 정보를 가져오려면 `TDIGEST.INFO racer_ages`를 사용합니다.

#### 스케치 재설정하기

=== "redis-cli"

    ```text
    > TDIGEST.RESET racer_ages
    OK
    ```

=== "Python"

    ```python
    res12 = r.tdigest().reset("racer_ages")
    print(res12)  # >>> OK
    ```

스케치 재설정: 새 데이터에 스케치를 재사용해야 할 때 TDIGEST.RESET으로 스케치의 모든 데이터 지우기

## 학술 자료

- [The _t_-digest: Efficient estimates of distributions](https://www.sciencedirect.com/science/article/pii/S2665963820300403)

## 참고 자료

- [t-digest: A New Probabilistic Data Structure in Redis Stack](https://redis.com/blog/t-digest-in-redis-stack/)
