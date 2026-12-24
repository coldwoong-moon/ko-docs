<!-- 원문: https://redis.io/docs/latest/develop/data-types/vector-sets/troubleshooting/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 문제 해결

Redis 벡터 집합을 사용할 때 생기는 문제를 진단하고 디버깅하기

## 흔한 어려움

벡터 집합은 설계상 근사적입니다. 그래서 정확히 일치하는 쿼리보다 디버깅이 까다롭습니다. 이 섹션은 재현율, 필터링, 그래프 구조와 관련된 문제를 이해하는 데 도움을 줍니다.

## 낮은 재현율 또는 누락된 결과

[`VSIM`](https://redis.io/docs/latest/commands/vsim/)이 예상한 항목을 반환하지 않으면 다음과 같이 합니다.

- `EF` 매개변수를 높입니다.

    ```bash
    VSIM myset VALUES 3 ... COUNT 10 EF 1000
    ```

- 양자화 모드를 확인합니다. 바이너리 양자화(`BIN`)는 정확도를 속도와 맞바꿉니다.
- `TRUTH`를 사용하여 결과를 선형 스캔과 비교합니다.

    ```bash
    VSIM myset VALUES 3 ... COUNT 10 TRUTH
    ```

    이렇게 하면 검증에 쓸 가장 정확한 결과를 얻을 수 있지만 느립니다.

## 필터링 문제

다음과 같은 경우 필터는 알림 없이 항목을 제외합니다.

- 요소의 속성에 필드가 없는 경우
- JSON이 유효하지 않은 경우
- 타입이 표현식과 일치하지 않는 경우(예: `.rating`이 문자열인데 `.rating > 8`을 사용)

[`VGETATTR`](https://redis.io/docs/latest/commands/vgetattr/)로 속성을 가져와 보세요.

```bash
VGETATTR myset myelement
```

필드 이름, JSON 유효성, 값 타입을 다시 확인하세요.

## 예상치 못한 메모리 사용

메모리 문제는 다음과 같은 원인으로 발생할 수 있습니다.

- 큰 벡터(`REDUCE`를 사용해 투영하여 줄이기)
- 링크 그래프를 부풀리는 높은 `M` 값
- 크거나 깊게 중첩된 JSON 속성
- 원시 `FP32` 벡터 저장(`NOQUANT`)

공간을 절약하려면 기본 `Q8` 양자화와 간결한 속성을 사용하세요.

## 그래프 살펴보기

[`VLINKS`](https://redis.io/docs/latest/commands/vlinks/)를 사용하여 노드의 연결을 살펴봅니다.

```bash
VLINKS myset myelement WITHSCORES
```

- 고립되었거나 약하게 연결된 노드가 있는지 확인하는 데 도움이 됩니다.
- 낮은 재현율의 원인을 설명하는 데 유용합니다.

## 삭제 시 급증

`DEL` 명령으로 큰 집합을 삭제하면 Redis가 메모리를 회수하고 HNSW 연결을 다시 만드는 동안 지연 시간이 잠시 급증할 수 있습니다.

## 복제의 특이점

- `REDUCE`를 사용한 `VADD`는 무작위 투영 행렬을 복제하지 않습니다.
- 복제본은 같은 입력에 대해 다른 투영 벡터를 만듭니다.

이는 유사도 검색에는 영향을 주지 않지만 [`VEMB`](https://redis.io/docs/latest/commands/vemb/) 출력에는 영향을 줍니다.

## 요약

| 증상                          | 시도해 볼 것                                                  |
|----------------------------------|-----------------------------------------------------------|
| 낮은 재현율                      | 더 높은 `EF` 사용, 양자화 확인, `TRUTH` 사용          |
| 필터가 너무 많이 제외함         | `VGETATTR`로 속성 검증, 표현식 단순화 |
| 메모리 급증                    | `REDUCE`, `Q8`, 더 작은 `M`, 간결한 JSON 사용             |
| REDUCE 사용 시 복제 불일치 | 복제본의 투영 벡터에 의존하지 않기          |

## 함께 보기

- [필터링된 검색](filtered-search.md)
- [메모리 사용량](memory.md)
- [성능](performance.md)
