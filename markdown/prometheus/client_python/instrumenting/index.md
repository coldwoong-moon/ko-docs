<!-- 원문: https://prometheus.github.io/client_python/instrumenting/ | Prometheus 3.17.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 계측하기

여섯 가지 메트릭 타입을 사용할 수 있습니다. 값이 어떻게 변하는지에 따라 선택하세요.

| 타입 | 업데이트 모델 | 용도 |
|------|-----------|---------|
| [카운터](counter.md) | 올라가기만 함 | 처리한 요청, 오류, 보낸 바이트 |
| [게이지](gauge.md) | 올라가고 내려감 | 큐 깊이, 활성 연결, 메모리 사용량 |
| [히스토그램](histogram.md) | 버킷별 관측값 | 요청 지연 시간, 요청 크기(쿼리에서 분위수가 필요한 경우) |
| [서머리](summary.md) | 관측값(개수 + 합계) | 요청 지연 시간, 요청 크기(평균으로 충분한 경우) |
| [Info](info.md) | 정적 키-값 쌍 | 빌드 버전, 환경 메타데이터 |
| [Enum](enum.md) | N개의 상태 중 하나 | 작업 상태, 수명 주기 단계 |

히스토그램과 서머리 중 선택하는 데 대한 더 깊은 지침은 Prometheus 문서의 [메트릭 타입](../../concepts/metric_types.md)과 [계측 모범 사례](../../practices/instrumentation.md#counter-vs-gauge-summary-vs-histogram)를 참고하세요.

## `_created` 메트릭 비활성화

기본적으로 카운터, 히스토그램, 서머리는 `_created` 접미사가 붙고 메트릭이 생성된 시점의 unix 타임스탬프를 값으로 갖는 추가 시계열을 내보냅니다. 이 정보가 도움이 되지 않으면 환경 변수 `PROMETHEUS_DISABLE_CREATED_SERIES=True`를 설정하거나 코드에서 비활성화할 수 있습니다.

```python
from prometheus_client import disable_created_metrics
disable_created_metrics()
```
