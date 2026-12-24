<!-- 원문: https://grafana.com/docs/grafana/latest/alerting/alerting-rules/create-recording-rules/migrate-recorded-queries/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 기록된 쿼리 마이그레이션하기

사용자는 몇 가지 쉬운 단계로 [현재 사용 중단된 기록된 쿼리(recorded queries)](../../../administration/recorded-queries/index.md)를 Grafana 관리형 기록 규칙으로 옮길 수 있습니다. 마이그레이션 과정을 단순하게 하기 위해 기록된 쿼리 목록에 기존 데이터 소스, 시간 범위, 간격 값과 함께 각 기록된 쿼리의 쿼리 PromQL이 표시됩니다.

## 기록된 쿼리를 Grafana 관리형 경보 규칙으로 마이그레이션하기

1. **Administration** -> **Plugins and Data** -> **Recorded queries**로 이동합니다.

1. 데이터 소스, 쿼리 PromQL, 간격, 시간 범위를 확인하고 접근하기 쉬운 곳에 복사합니다.

    [그림: 관련된 기록된 쿼리 정보의 예](https://grafana.com/media/docs/alerting/rec-query-example.png)

1. 이제 **Alerting** -> **Alert rules**로 이동합니다.

1. Alert rules 페이지 상단에서 **More** -> **New Grafana recording rule**을 클릭합니다.

    기록 규칙의 이름과 기록 규칙이 생성하는 새 메트릭의 이름을 추가합니다.

1. 데이터 소스를 선택하고 비율 쿼리 PromQL을 쿼리 빌더에 붙여 넣습니다.

    **Options**를 클릭하고 Time Range가 기록된 쿼리와 같은지 확인합니다.

1. 규칙을 만들 폴더를 선택합니다.

1. 규칙에 레이블을 추가합니다.

1. 평가 그룹을 선택하거나 만듭니다. 평가 그룹의 평가 간격을 기록된 쿼리의 간격으로 설정합니다.

1. 규칙을 검토하고 완료되면 Save **rule and exit**를 클릭합니다.

1. 기록된 쿼리가 참조되던 모든 영역을 새 Grafana 관리형 기록 규칙을 사용하도록 업데이트합니다.
