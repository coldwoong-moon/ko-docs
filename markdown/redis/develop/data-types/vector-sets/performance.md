<!-- 원문: https://redis.io/docs/latest/develop/data-types/vector-sets/performance/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 성능

부하 상황에서 Redis 벡터 집합이 어떻게 동작하는지와 속도 및 재현율을 최적화하는 방법 알아보기

## 쿼리 성능

[`VSIM`](https://redis.io/docs/latest/commands/vsim/)을 사용하는 벡터 유사도 쿼리는 기본적으로 스레드로 실행됩니다. Redis는 최대 32개의 스레드를 사용하여 이 쿼리를 병렬로 처리합니다.

- `VSIM` 성능은 사용 가능한 CPU 코어 수에 거의 선형으로 확장됩니다.
- 300차원 벡터 300만 개 항목의 집합에 int8 양자화를 사용할 때 초당 약 50,000개의 유사도 쿼리를 기대할 수 있습니다.
- 성능은 `EF` 매개변수에 크게 좌우됩니다.

    - `EF`가 높으면 재현율이 좋아지지만 검색이 느려집니다.
    - `EF`가 낮으면 정확도는 떨어지지만 결과가 더 빨리 반환됩니다.

## 삽입 성능

[`VADD`](https://redis.io/docs/latest/commands/vadd/) 명령으로 벡터를 삽입하는 작업은 쿼리보다 계산 비용이 큽니다.

- 삽입은 기본적으로 단일 스레드로 실행됩니다.
- `CAS` 옵션을 사용하면 후보 그래프 검색을 백그라운드 스레드로 넘길 수 있습니다.
- 단일 노드에서 초당 수천 건의 삽입을 기대할 수 있습니다.

## 양자화의 영향

양자화는 속도와 메모리 모두에 큰 영향을 줍니다.

- `Q8`(기본값): `FP32`보다 4배 작고 재현율과 속도가 높음
- `BIN`(바이너리): `FP32`보다 32배 작고 재현율이 낮으며 검색이 가장 빠름
- `NOQUANT`(`FP32`): 전체 정밀도, 느린 성능, 가장 높은 메모리 사용량

정밀도와 효율 사이의 절충에 가장 잘 맞는 양자화 모드를 사용하세요. 아래 예제는 모드에 따라 간단한 벡터가 어떻게 달라지는지 보여 줍니다. `NOQUANT` 모드에서도 부동소수점 반올림 때문에 값이 약간 바뀐다는 점에 유의하세요.

=== "redis-cli"

    ```text
    > VADD quantSetQ8 VALUES 2 1.262185 1.958231 quantElement Q8
    (integer) 1
    > VEMB quantSetQ8 quantElement
    1) "1.2643694877624512"
    2) "1.958230972290039"

    > VADD quantSetNoQ VALUES 2 1.262185 1.958231 quantElement NOQUANT
    (integer) 1
    > VEMB quantSetNoQ quantElement
    1) "1.262184977531433"
    2) "1.958230972290039"

    > VADD quantSetBin VALUES 2 1.262185 1.958231 quantElement BIN
    (integer) 1
    > VEMB quantSetBin quantElement
    1) "1"
    2) "1"
    ```

=== "Python"

    ```python
    # Import `QuantizationOptions` enum using:
    #
    # from redis.commands.vectorset.commands import (
    #   QuantizationOptions
    # )
    res31 = r.vset().vadd(
        "quantSetQ8", [1.262185, 1.958231],
        "quantElement",
        quantization=QuantizationOptions.Q8
    )
    print(res31)  # >>> 1

    res32 = r.vset().vemb("quantSetQ8", "quantElement")
    print(f"Q8: {res32}")
    # >>> Q8: [1.2643694877624512, 1.958230972290039]

    res33 = r.vset().vadd(
        "quantSetNoQ", [1.262185, 1.958231],
        "quantElement",
        quantization=QuantizationOptions.NOQUANT
    )
    print(res33)  # >>> 1

    res34 = r.vset().vemb("quantSetNoQ", "quantElement")
    print(f"NOQUANT: {res34}")
    # >>> NOQUANT: [1.262184977531433, 1.958230972290039]

    res35 = r.vset().vadd(
        "quantSetBin", [1.262185, 1.958231],
        "quantElement",
        quantization=QuantizationOptions.BIN
    )
    print(res35)  # >>> 1

    res36 = r.vset().vemb("quantSetBin", "quantElement")
    print(f"BIN: {res36}")
    # >>> BIN: [1, 1]
    ```

양자화 모드: VADD와 VEMB로 Q8, NOQUANT, BIN 양자화 모드를 비교하여 정밀도, 메모리, 성능 사이의 절충 이해하기

## 삭제 성능

[`DEL`](https://redis.io/docs/latest/commands/del/)로 큰 벡터 집합을 삭제하면 지연 시간이 급증할 수 있습니다.

- Redis가 많은 그래프 노드의 연결을 끊고 재구성해야 합니다.
- 수백만 개의 요소를 삭제할 때 지연이 가장 두드러집니다.

## 저장 및 로드 성능

벡터 집합은 전체 HNSW 그래프 구조를 저장하고 로드합니다.

- 디스크에서 다시 로드하는 작업은 빠르며 그래프를 다시 만들 필요가 없습니다.

예: 구성 요소가 300개인 300만 개 벡터 집합은 약 15초 만에 로드됩니다.

## 튜닝 팁 요약

| 요소     | 성능에 미치는 영향               | 팁                                            |
|------------|-------------------------------------|------------------------------------------------|
| `EF`       | 쿼리가 느려지지만 재현율이 높아짐    | 낮은 값(예: 200)에서 시작해 높여 가며 조정           |
| `M`        | 노드당 메모리가 늘지만 재현율이 좋아짐 | 재현율이 너무 낮지 않으면 기본값 사용          |
| 양자화 타입 | 바이너리가 가장 빠르고 `FP32`가 가장 느림| 전체 정밀도가 필요하지 않으면 `Q8` 또는 `BIN` 사용 |
| `CAS`      | 스레드를 사용해 삽입이 빨라짐    | 높은 쓰기 처리량이 필요할 때 사용       |

## 함께 보기

- [메모리 사용량](memory.md)
- [확장성](scalability.md)
- [필터링된 검색](filtered-search.md)
