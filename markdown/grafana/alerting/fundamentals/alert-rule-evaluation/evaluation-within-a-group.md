<!-- 원문: https://grafana.com/docs/grafana/latest/alerting/fundamentals/alert-rule-evaluation/evaluation-within-a-group/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 그룹 안에서 규칙이 평가되는 방식

각 평가 그룹에는 규칙이 평가되는 빈도를 결정하는 **평가 간격**이 있습니다. 예를 들어 평가는 `10s`, `30s`, `1m`, `10m` 등마다 이루어질 수 있습니다.

서로 다른 평가 그룹의 규칙은 동시에 평가될 수 있습니다.

같은 평가 그룹 안의 규칙은 규칙 유형에 따라 동시에 또는 순차적으로 평가될 수 있습니다.

- 같은 그룹 안의 **Grafana 관리형** 규칙은 동시에 평가됩니다. 같은 평가 간격에 걸쳐 서로 다른 시간에 평가되지만 같은 평가 타임스탬프를 표시합니다.

- 같은 그룹 안의 **데이터 소스 관리형** 규칙은 하나씩 순차적으로 평가됩니다. 이는 기록 규칙이 경보 규칙보다 먼저 평가되도록 보장하는 데 유용합니다.

- **[데이터 소스 관리형 규칙에서 가져온](https://grafana.com/docs/grafana/latest/alerting/alerting-rules/alerting-migration/) Grafana 관리형 규칙**도 원래 규칙 그룹에 나타나는 순서대로 순차적으로 평가됩니다. Grafana는 이를 평가 시퀀스로 실행하며 각 규칙은 이전 규칙이 끝난 후 시작됩니다. 이를 통해 규칙이 앞의 기록 규칙에 의존할 때 평가 순서가 유지됩니다.

기록 규칙 결과에 의존하는 Grafana 관리형 규칙의 경우 규칙 시퀀스로 명시적인 평가 순서를 정의할 수 있습니다. 시퀀스는 공유 간격으로 기록 규칙을 먼저 평가한 다음 경보 규칙을 평가합니다. 방법은 [규칙 시퀀스 설정하기](https://grafana.com/docs/grafana/latest/alerting/alerting-rules/rule-sequences/)를 참고하세요.
