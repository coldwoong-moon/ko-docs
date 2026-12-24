<!-- 원문: https://grafana.com/docs/grafana/latest/alerting/alerting-rules/create-recording-rules/create-recording-rule-tempo/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Tempo용 Grafana 관리형 기록 규칙 만들기

!!! note

    Tempo용 Grafana 관리형 기록 규칙은 현재 [비공개 프리뷰](https://grafana.com/docs/release-life-cycle/) 상태입니다.

Grafana 관리형 기록 규칙을 사용하면 쿼리 결과를 미리 계산하여 새 시계열 메트릭으로 저장할 수 있습니다. 그런 다음 이 메트릭을 대시보드, 경보 또는 다운스트림 쿼리에서 재사용하여 성능과 신뢰성을 높일 수 있습니다.

이 안내서에서는 TraceQL 메트릭 쿼리, 시간 범위 정렬, 평가 지연 같은 제품별 고려 사항을 포함하여 **Tempo 데이터 소스**의 기록 규칙을 설정하는 방법을 설명합니다.

추가 정보는 [Grafana 관리형 기록 규칙](create-grafana-managed-recording-rules.md)을 참고하세요.

## 새 Tempo 기록 규칙 만들기

1. Grafana에서 **Alerts & IRM** > **Alerting** > **Alert rules**로 이동합니다.

1. **More+** 메뉴에서 **New Grafana recording rule**을 선택합니다.

1. 기록 규칙과 메트릭 이름을 입력합니다.

    **New recording rule** 창에서 다음을 설정합니다.

    - **Name**: 사람이 읽을 수 있는 기록 규칙 식별자입니다.
    - **Metric**: 생성될 새 메트릭 시계열의 Prometheus 호환 이름입니다. 자세한 내용은 [Prometheus 메트릭 이름](https://prometheus.io/docs/concepts/data_model/#metric-names-and-labels)을 참고하세요.
    - **Target data source**: (규칙의 결과를 저장하기 위해) *쓰기* 권한이 있는 **Prometheus** 데이터 소스여야 합니다. Prometheus 또는 Mimir 메트릭 백엔드가 Grafana의 새 시계열 쓰기를 허용하는지 확인하세요.

1. 기록 규칙을 정의합니다.
    - **Data source**: *읽기* 권한이 있는 **Tempo** 데이터 소스를 선택합니다.
    - **Options** 드롭다운에서 시간 범위를 지정합니다.

        !!! note

            Grafana 경보는 고정된 상대 시간 범위만 지원합니다. 예를 들면 `now-5m: now-4m`입니다.

            `2021-12-02 00:00:00 to 2021-12-05 23:59:592` 같은 절대 시간 범위나 `now/d to: now` 같은 반상대 시간 범위는 지원하지 않습니다.

        - TraceQL 메트릭 쿼리는 일정 시간 창에 대한 **인스턴트 쿼리**로 실행됩니다.
        - 선택한 범위가 집계 창을 정의합니다. 예를 들어 4분 지연이 있는 1분 기록 규칙 간격에는 `now-5m: now-4m`을 사용합니다. TraceQL 쿼리는 선택한 간격에 대해 실행됩니다.
        - 아직 전송 중인 트레이스를 고려하여 항상 몇 분(예: 2~5분)의 **지연**을 포함하세요. 이렇게 하면 늦게 도착하는 스팬을 놓치지 않습니다.
        - **Max data points**와 **Interval**은 TraceQL 인스턴트 쿼리와 관련이 없습니다.

    - **Query**: 유효한 TraceQL 메트릭 쿼리를 입력합니다.

        ```
        { resource.service.name = "checkout" }  | count_over_time()
        ```

    - **Expressions**: 일반적으로 **Reduce** > **Last**를 사용하여 가장 최근에 계산된 값을 가져옵니다.

    [그림: Tempo용 기록 규칙 정의하기.](https://grafana.com/media/docs/grafana/alerting/screenshot-recording-rule-tempo-definition-private-preview.png)

1. **폴더**를 선택하고 **레이블**을 추가하여 규칙을 정리합니다.
    - 레이블은 나중에 규칙을 그룹화하거나 필터링하는 데 도움이 됩니다.
    - 폴더는 UI 구성과 RBAC 범위 지정을 제공합니다.

1. 평가 동작을 설정합니다.

    기록 규칙은 평가 그룹에 의해 고정된 간격으로 실행됩니다. 이 간격을 쿼리의 시간 범위와 맞추세요.

    !!! caution

        평가 그룹의 **Evaluation interval**은 쿼리 창의 크기와 같아야 합니다. 예를 들어 쿼리가 `now-5m: now-4m`(4분 지연이 있는 1분 창)을 다루는 경우 **1분 평가 간격**을 사용합니다. 이렇게 하면 각 평가가 겹치지 않는 새 샘플을 생성합니다.

    [그림: Tempo용 기록 규칙 평가 그룹 정의하기.](https://grafana.com/media/docs/grafana/alerting/screenshot-recording-rule-tempo-evaluation-group-private-preview.png)

## 모범 사례

- 전송 중인 스팬이 손실되지 않도록 쿼리 범위에 항상 최소 2분의 지연을 포함하세요.
- 평가 간격을 쿼리 창 크기와 맞추세요.
- 기록 규칙이 생성한 시계열은 선택한 쿼리 시간 범위에 따라 시간이 이동합니다. 원래 타임라인에 다시 맞추려면 Prometheus 쿼리에 `offset` 수정자를 적용할 수 있습니다.
