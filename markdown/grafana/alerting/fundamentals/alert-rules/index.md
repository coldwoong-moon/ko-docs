<!-- 원문: https://grafana.com/docs/grafana/latest/alerting/fundamentals/alert-rules/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 경보 규칙

경보 규칙은 경보 규칙이 언제 발생해야 하는지에 대한 평가 기준의 집합입니다. 경보 규칙은 다음으로 구성됩니다.

1. 평가할 데이터셋을 선택하는 [쿼리](queries-conditions.md#data-source-queries).
1. 경보 인스턴스를 트리거하기 위해 쿼리가 충족하거나 초과해야 하는 [경보 조건](queries-conditions.md#alert-condition)(임계값).

    [그림: Prometheus 쿼리 편집기와 경보 조건을 사용하는 경보 쿼리](https://grafana.com/media/docs/alerting/alerting-query-conditions-default-options.png)

1. [경보 규칙 평가](../alert-rule-evaluation/index.md)의 빈도를 지정하는 간격과 경보 인스턴스를 트리거하기 위해 조건이 얼마나 오래 충족되어야 하는지를 나타내는 기간.
1. 표현식, 레이블, 어노테이션, 오류 및 데이터 없음 처리, 알림 라우팅 등을 포함한 기타 사용자 지정 가능한 옵션.

## Grafana 관리형 경보 규칙 정보

Grafana 관리형 경보 규칙은 단일 경보 규칙에서 여러 데이터 소스를 포함하여 다양한 백엔드 데이터 소스를 쿼리할 수 있습니다. 표현식 기반 변환, 고급 경보 조건, 알림의 이미지, 오류 및 데이터 없음 상태 처리 [등](../../alerting-rules/create-data-source-managed-rule.md#comparison-with-grafana-managed-rules)을 지원합니다.

지원되는 공개 데이터 소스는 [Grafana 플러그인 디렉터리](https://grafana.com/grafana/plugins/data-source-plugins/?features=alerting)에서 찾을 수 있습니다. 단계별 방법은 [Grafana 관리형 경보 규칙 설정하기](../../alerting-rules/create-grafana-managed-rule.md)를 참고하세요.

## 기록 규칙

경보 규칙과 마찬가지로 기록 규칙은 주기적으로 평가됩니다. 기록 규칙은 자주 사용되거나 계산 비용이 많이 드는 쿼리를 미리 계산하고 결과를 새 시계열 메트릭으로 저장합니다.

그런 다음 새 기록 메트릭을 경보 규칙과 대시보드에서 사용하여 쿼리를 최적화할 수 있습니다. 자세한 내용은 [기록 규칙 만들기](../../alerting-rules/create-recording-rules/index.md)를 참고하세요.
