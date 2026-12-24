<!-- 원문: https://grafana.com/docs/grafana/latest/fundamentals/exemplars/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 예시(exemplar) 소개

예시(exemplar)는 주어진 시간 간격에서 수행된 측정을 대표하는 특정 트레이스입니다.
메트릭은 시스템을 집계된 관점으로 보여 주는 데 뛰어나고 트레이스는 단일 요청을 세밀하게 보여 주는데, exemplar는 이 둘을 연결하는 방법입니다.

회사 웹사이트의 트래픽이 급증하고 있다고 가정해 보겠습니다.
80% 이상의 사용자는 2초 이내에 웹사이트에 접근할 수 있지만, 일부 사용자는 평소보다 긴 응답 시간을 겪어 사용자 경험이 나빠집니다.

지연 시간에 영향을 주는 요인을 파악하려면 빠른 응답의 트레이스와 느린 응답의 트레이스를 비교해야 합니다.
일반적인 프로덕션 환경의 방대한 데이터양을 고려하면 이는 매우 고되고 시간이 많이 드는 작업입니다.

Exemplar를 사용하면 시간 간격 내에서 지연 시간이 긴 쿼리 트레이스를 정확히 찾아내어 데이터 분포 안의 문제를 격리하는 데 도움이 됩니다.
지연 시간 문제를 몇 개의 exemplar 트레이스로 좁힌 후에는 추가적인 시스템 기반 정보나 위치 속성과 결합하여 근본 원인 분석을 더 빨리 수행할 수 있고, 이를 통해 성능 문제를 신속하게 해결할 수 있습니다.

Exemplar는 Prometheus 데이터 소스에서만 지원됩니다.
기능을 활성화하면 기본적으로 exemplar 데이터를 사용할 수 있습니다.
Exemplar 설정과 활성화 방법에 대한 자세한 내용은 [Prometheus 설정 옵션](../../datasources/prometheus/configure/index.md#configuration-options)의 Exemplars 절을 참고하세요.

Grafana는 Explore 뷰와 대시보드에서 메트릭과 함께 exemplar를 표시합니다.
각 exemplar는 강조된 별로 표시됩니다.
Exemplar 위에 커서를 올리면 키-값 쌍의 조합인 고유한 트레이스 ID를 볼 수 있습니다.
더 조사하려면 `traceID` 프로퍼티 옆의 파란색 버튼을 클릭합니다.

[그림: exemplar의 상세 창을 보여 주는 스크린샷](https://grafana.com/media/docs/grafana/exemplars/screenshot-exemplars.png)

메트릭과 로그에서 드릴다운하여 exemplar 트레이스 세부 정보를 보는 방법은 [exemplar 데이터 보기](#view-exemplar-data)를 참고하세요.
Exemplar에 대해 더 알아보려면 블로그 게시물 [Intro to exemplars, which enable Grafana Tempo’s distributed tracing at massive scale](https://grafana.com/blog/2021/03/31/intro-to-exemplars-which-enable-grafana-tempos-distributed-tracing-at-massive-scale/)을 참고하세요.

## Exemplar 데이터 보기

Prometheus 데이터 소스에서 exemplar 지원을 활성화하면 Explore 뷰나 Loki 로그 세부 정보에서 exemplar 데이터를 볼 수 있습니다.

### Explore에서 보기

Explore는 exemplar 트레이스를 메트릭 데이터와 함께 강조된 별로 시각화합니다.
Explore가 트레이스 데이터를 시각화하는 방법에 대한 자세한 내용은 [Explore의 트레이싱](../../visualizations/explore/trace-integration.md)을 참고하세요.

Exemplar 트레이스의 세부 정보를 살펴보려면 다음과 같이 합니다.

1. Exemplar(강조된 별) 위에 커서를 놓습니다.
    사용 중인 트레이스 데이터 소스에 따라 `Query with <DATA SOURCE NAME>` 레이블이 있는 파란색 버튼이 표시될 수 있습니다.
    다음 예제에서 트레이싱 데이터 소스는 Tempo입니다.

    [그림: exemplar 세부 정보를 보여 주는 스크린샷](https://grafana.com/media/docs/grafana/exemplars/screenshot-exemplar-details.png)

1. `traceID` 프로퍼티 옆의 **Query with Tempo** 옵션을 클릭합니다.
    트레이스 안의 스팬을 비롯한 트레이스 세부 정보가 오른쪽의 별도 패널에 나열됩니다.

    [그림: 트레이스 세부 정보 패널이 있는 Explore 뷰](https://grafana.com/media/docs/grafana/exemplars/screenshot-exemplar-explore-view.png)

드릴다운하여 트레이스와 스팬 세부 정보를 분석하는 방법에 대한 자세한 내용은 [트레이스와 스팬 세부 정보 분석하기](#analyze-trace-and-spans) 절을 참고하세요.

### 로그에서 보기

Explore의 Loki 로그에서도 exemplar 트레이스 세부 정보를 볼 수 있습니다.
Loki의 Derived fields 링크에 정규 표현식을 사용하여 `traceID` 정보를 추출하세요.
이제 Loki 로그를 펼치면 **Detected fields** 섹션 아래에서 `traceID` 프로퍼티를 볼 수 있습니다.
로그 메시지의 일부를 내부 또는 외부 링크로 추출하는 방법에 대한 자세한 내용은 [Loki에서 파생 필드 사용하기](../../visualizations/explore/logs-integration.md)를 참고하세요.

Exemplar 트레이스의 세부 정보를 보려면 다음과 같이 합니다.

1. 로그 줄을 펼치고 `Fields` 섹션까지 아래로 스크롤합니다.
    백엔드 트레이스 데이터 소스에 따라 `<DATA SOURCE NAME>` 레이블이 있는 파란색 버튼이 표시될 수 있습니다.

1. `traceID` 프로퍼티 옆의 파란색 버튼을 클릭합니다.
    일반적으로 버튼에는 백엔드 데이터 소스의 이름이 있습니다.
    다음 예제에서 트레이싱 데이터 소스는 Tempo입니다.
    트레이스 안의 스팬을 비롯한 트레이스 세부 정보가 오른쪽의 별도 패널에 나열됩니다.

[그림: 트레이스 세부 정보 패널이 있는 Explore 뷰](https://grafana.com/media/docs/grafana/exemplars/screenshot-exemplar-loki-logs.png)

드릴다운하여 트레이스와 스팬 세부 정보를 분석하는 방법에 대한 자세한 내용은 [트레이스와 스팬 세부 정보 분석하기](#analyze-trace-and-spans) 절을 참고하세요.

### 트레이스와 스팬 분석하기

이 패널은 트레이스의 세부 정보를 여러 부분으로 나누어 보여 줍니다.

- 맨 위 부분은 트레이스 ID를 표시하여 쿼리 결과가 특정 트레이스에 해당함을 나타냅니다.

    `Add query` 버튼을 사용하여 결과에 더 많은 트레이스를 추가할 수 있습니다.

- 다음 부분은 특정 트레이스의 전체 스팬을 좁은 띠로 보여 줍니다.
    클라이언트부터 데이터베이스 쿼리까지 트레이스의 모든 수준이 표시되어, HTTP 요청이 처리된 모든 계층에 걸친 시간 분포를 조감할 수 있습니다.
    1. 이 띠 뷰 안을 클릭하면 스팬 안의 더 작은 시간 구간을 확대한 뷰를 표시할 수 있습니다. 이 확대 뷰는 패널의 맨 아래 부분에 나타납니다.

    1. 확대 뷰에서 트레이스의 여러 수준을 펼치거나 접어 관심 있는 특정 스팬까지 드릴다운할 수 있습니다.

        예를 들어 띠 뷰에서 지연 시간의 대부분이 앱 계층에서 발생했음을 보여 준다면, 트레이스를 앱 계층까지 펼쳐 문제를 더 조사할 수 있습니다.
        특정 스팬 계층을 펼치려면 왼쪽 아이콘을 클릭합니다.
        같은 버튼으로 펼쳐진 스팬을 접을 수 있습니다.

- 임의의 수준에서 스팬의 세부 정보를 보려면 스팬 자체를 클릭합니다.

    그러면 스팬과 연결된 추가 메타데이터가 표시됩니다.
    메타데이터 자체는 처음에 좁은 띠로 표시되지만, 메타데이터 띠를 클릭하면 더 자세한 내용을 볼 수 있습니다.

    [그림: 스팬 세부 정보](https://grafana.com/media/docs/grafana/exemplars/screenshot-exemplar-span-details.png)
