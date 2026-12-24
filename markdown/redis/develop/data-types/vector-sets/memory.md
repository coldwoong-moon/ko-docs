<!-- 원문: https://redis.io/docs/latest/develop/data-types/vector-sets/memory/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 메모리 최적화

Redis 벡터 집합의 메모리 사용량을 최적화하는 방법 알아보기

## 개요

Redis 벡터 집합은 효율적이지만 벡터 유사도 인덱싱과 그래프 순회에는 메모리 절충이 필요합니다. 이 가이드는 양자화, 그래프 튜닝, 속성 선택을 통해 메모리 사용을 관리하는 데 도움을 줍니다.

## 양자화 모드

벡터 집합은 세 가지 양자화 수준을 지원합니다.

| 모드       | 메모리 사용량  | 재현율 | 참고                           |
|------------|---------------|--------|---------------------------------|
| `Q8`       | 4배 작음    | 높음   | 기본값, 빠르고 정확함      |
| `BIN`      | 32배 작음   | 낮음  | 가장 빠름, 대략적인 검색에 가장 적합 |
| `NOQUANT`  | 전체 크기     | 가장 높음| 정밀도가 가장 좋고 가장 느림         |

초고정밀도(`NOQUANT` 사용)나 초고효율(`BIN` 사용)이 필요한 사용 사례가 아니라면 `Q8`을 사용하세요.

## 그래프 구조 메모리

HNSW 그래프는 노드마다 여러 연결을 저장합니다. 각 노드는 다음과 같습니다.

- 평균 `M * 2 + M * 0.33`개의 포인터를 가집니다(기본값 M = 16).
- 포인터를 각각 8바이트로 저장합니다.
- 노드당 약 1.33개의 계층을 할당합니다.

> M = 64인 노드 하나는 링크만으로 약 1KB를 사용할 수 있습니다.

메모리를 줄이는 방법은 다음과 같습니다.

- `M`을 낮춰 노드당 연결을 줄입니다.
- 재현율을 개선할 필요가 없다면 `M`에 불필요하게 큰 값을 사용하지 않습니다.

## 속성과 레이블 크기

각 노드는 다음을 저장합니다.

- 문자열 레이블(요소 이름)
- 선택적인 JSON 속성 문자열

팁은 다음과 같습니다.

- 레이블에는 짧은 고정 길이 문자열을 사용합니다.
- 속성 JSON은 최소한으로 평평하게 유지합니다. 예를 들어 중첩된 데이터 대신 `{"year":2020}`을 사용합니다.

## 벡터 차원

고차원 벡터는 저장 공간을 늘립니다.

- `FP32`에서 구성 요소 300개 = 벡터당 1200바이트
- `Q8`에서 구성 요소 300개 = 벡터당 300바이트

[`VADD`](https://redis.io/docs/latest/commands/vadd/)를 실행할 때 [무작위 투영](https://en.wikipedia.org/wiki/Random_projection)을 적용하는 `REDUCE` 옵션을 사용하여 이를 줄일 수 있습니다.

=== "redis-cli"

    ```text
    >VADD setNotReduced VALUES 300 ... element
    (integer) 1
    > VDIM setNotReduced
    (integer) 300

    >VADD setReduced REDUCE 100 VALUES 300 ... element
    (integer) 1
    > VDIM setReduced
    (integer) 100
    ```

=== "Python"

    ```python
    # Create a list of 300 arbitrary values.
    values = [x / 299 for x in range(300)]

    res37 = r.vset().vadd(
        "setNotReduced",
        values,
        "element"
    )
    print(res37)  # >>> 1

    res38 = r.vset().vdim("setNotReduced")
    print(res38)  # >>> 300

    res39 = r.vset().vadd(
        "setReduced",
        values,
        "element",
        reduce_dim=100
    )
    print(res39)  # >>> 1

    res40 = r.vset().vdim("setReduced")  # >>> 100
    print(res40)
    ```

차원 축소: 검색 품질을 유지하면서 메모리 사용을 최적화해야 할 때 VADD의 REDUCE 옵션으로 무작위 투영을 적용하여 벡터 차원 줄이기

이 예제는 300차원 벡터를 100차원으로 투영하여 재현율을 일부 희생하는 대신 크기를 줄이고 속도를 높입니다.

## 요약

| 전략            | 효과                                   |
|---------------------|------------------------------------------|
| `Q8` 사용            | 대부분의 사용 사례에 가장 좋은 절충         |
| `BIN` 사용           | 최소 메모리, 가장 빠른 검색           |
| `M` 낮추기           | HNSW 링크 그래프 크기 축소             |
| 차원 줄이기   | 벡터당 메모리 감소                   |
| JSON 최소화       | 더 작은 속성, 노드당 메모리 감소 |

## 함께 보기

- [성능](performance.md)
- [확장성](scalability.md)
