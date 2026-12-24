<!-- 원문: https://grafana.com/docs/grafana/latest/alerting/fundamentals/alert-rule-evaluation/alert-rule-state-and-health/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 경보 규칙 상태와 상태 점검

각 경보 규칙은 하나 이상의 경보 인스턴스를 생성할 수 있습니다. [다차원 경보 예제](https://grafana.com/docs/grafana/latest/alerting/examples/multi-dimensional-alerts/)에 표시된 것처럼 시리즈나 차원마다 경보 인스턴스가 하나씩 생성됩니다.

같은 경보 규칙의 각 경보 인스턴스는 서로 다른 타깃을 나타내며 서로 다른 상태일 수 있습니다. 예를 들어 한 경보 인스턴스는 **Normal**이고 다른 인스턴스는 **Alerting**일 수 있습니다.

[그림: 다차원 경보 규칙. 경보 규칙 상태와 경보 규칙 상태 점검은 경보 인스턴스의 상태에 따라 결정됩니다.](https://grafana.com/media/docs/alerting/alert-rule-example-multiple-alert-instances.png)

경보 규칙 상태와 경보 규칙 상태 점검은 [경보 인스턴스의 상태](nodata-and-error-states.md#alert-instance-states)에 따라 결정됩니다.

## 경보 규칙 상태

경보 규칙은 다음 상태 중 하나일 수 있습니다.

| 상태 | 설명 |
| ----------- | ---------------------------------------------------------------------------------------------------- |
| **Normal** | 평가 엔진이 반환한 경보 인스턴스 중 `Pending`이나 `Alerting` 상태인 것이 없습니다. |
| **Pending** | 평가 엔진이 반환한 경보 인스턴스 중 하나 이상이 `Pending`입니다. |
| **Firing** | 평가 엔진이 반환한 경보 인스턴스 중 하나 이상이 `Alerting`입니다. |

## 경보 규칙 상태 점검

경보 규칙에는 다음 상태 점검 값 중 하나가 있을 수 있습니다.

| 상태 | 설명 |
| ---------------------- | -------------------------------------------------------------------------------------------------------- |
| **Ok** | 경보 규칙을 평가할 때 오류가 없습니다. |
| **Error** | 경보 규칙을 평가할 때 오류가 발생했습니다. |
| **No Data** | 경보 규칙 쿼리가 데이터를 반환하지 않습니다. |
| **{status}, KeepLast** | 규칙이 다른 상태를 받았을 것이지만 경보 규칙의 마지막 상태를 유지하도록 설정되었습니다. |
