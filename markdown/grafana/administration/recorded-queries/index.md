<!-- 원문: https://grafana.com/docs/grafana/latest/administration/recorded-queries/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 기록된 쿼리(사용 중단)

!!! warning

    기록된 쿼리는 사용 중단되었습니다. 대신 새로운 [Grafana 관리형 기록 규칙](../../alerting/alerting-rules/create-recording-rules/create-grafana-managed-recording-rules.md)을 사용하세요.

    기록된 쿼리를 Grafana 관리형 기록 규칙으로 마이그레이션하는 방법을 알아보려면 [여기](../../alerting/alerting-rules/create-recording-rules/migrate-recorded-queries.md)의 마이그레이션 문서를 참고하세요.

기록된 쿼리를 사용하면 정해진 간격으로 데이터 포인트의 스냅샷을 찍어 시간에 따른 추세를 볼 수 있습니다. 이를 통해 과거 추세에 대한 인사이트를 얻을 수 있습니다.

시계열을 반환하지 않는 플러그인의 경우 과거 데이터를 그래프로 나타내는 것이 유용할 수 있습니다. 예를 들어 ServiceNow를 쿼리하여 요청 응답 시간의 기록을 보고 싶지만, ServiceNow는 현재 시점의 메트릭만 반환할 수 있습니다.

!!! note

    [Grafana Enterprise](../../introduction/grafana-enterprise.md)와 [Grafana Cloud](https://grafana.com/docs/grafana-cloud/)에서 사용할 수 있습니다.

## 기록된 쿼리의 작동 방식

!!! note

    기록된 쿼리를 사용하려면 먼저 관리자가 Prometheus 데이터 소스를 설정하고 [원격 쓰기 대상](#remote-write-target)과 연결해야 합니다.

기록된 쿼리는 백엔드 데이터 소스 플러그인에서만 작동합니다. 백엔드 데이터 소스 플러그인에 대한 자세한 내용은 [백엔드 데이터 소스 플러그인](https://grafana.com/tutorials/build-a-data-source-backend-plugin/)을 참고하세요. 다음 네 가지 유형의 쿼리를 기록할 수 있습니다.

- 단일 행과 열 - 단일 행과 열을 반환하는 쿼리입니다.
- 행 개수 - 개수를 셀 의미 있는 행을 반환하는 쿼리입니다.
- 표현식 - 모든 표현식입니다. 표현식을 만들고 사용하는 방법에 대해 자세히 알아보려면 [표현식 쿼리 작성하기](../../visualizations/panels-visualizations/query-transform-data/expression-queries/index.md)를 참고하세요.
- 데이터플레인 숫자 - [데이터플레인 숫자 종류](https://grafana.com/developers/dataplane/numeric)의 데이터를 반환하는 쿼리입니다.

기록된 쿼리를 만들거나 활성화하면 즉시 스냅샷을 만들고 정해진 간격으로 계속 스냅샷을 만듭니다. 기록된 쿼리를 비활성화하거나 삭제하거나 Grafana가 실행 중이 아니면 스냅샷 생성을 중지합니다. 데이터 포인트는 백엔드에서 기록된 쿼리를 실행하고 각 결과를 원격 쓰기가 활성화된 Prometheus 인스턴스로 전달하는 방식으로 수집됩니다.

## 기록된 쿼리 사용하기

기록된 쿼리를 사용하려면 쿼리를 만들어 대시보드에 추가합니다. 그런 다음 **Preferences**의 **Recorded queries** 탭에서 관리할 수 있습니다.

### 기록된 쿼리 만들기

1. 대시보드의 패널 편집 화면에서 기록하려는 쿼리를 찾거나 만듭니다. 쿼리는 행과 열을 하나씩만 반환해야 합니다. 더 많이 반환하는 경우에도 "count" 옵션을 사용하여 반환된 결과 수를 기록할 수 있습니다.
    - 쿼리의 데이터 소스는 백엔드 데이터 소스여야 합니다.
    - 표현식을 사용하여 시계열 쿼리의 데이터를 집계할 수 있습니다. 표현식을 만들고 사용하는 방법에 대해 자세히 알아보려면 [표현식 쿼리 작성하기](../../visualizations/panels-visualizations/query-transform-data/expression-queries/index.md)를 참고하세요.
1. 쿼리 편집기 오른쪽 상단에 있는 쿼리 기록 버튼을 클릭합니다.
1. 기록된 쿼리 정보를 입력합니다. 별도로 표시되지 않은 한 모든 필드는 필수입니다.
    - Name - 기록된 쿼리의 이름입니다.
    - Description - (선택 사항) 기록된 쿼리 목록에 표시할 기록된 쿼리의 설명입니다.
    - Interval - 스냅샷을 찍는 간격입니다. 간격은 기록된 쿼리를 만들 때 시작되며 기록된 쿼리를 일시 중지하거나 삭제하면 중지됩니다. 기록된 쿼리의 일시 중지와 삭제에 대한 자세한 내용은 [기록된 쿼리 관리하기](#manage-recorded-queries)를 참고하세요.
    - Range - 쿼리의 상대 시간 범위입니다. 범위로 `30m`을, 간격으로 `1h`를 선택하면 쿼리는 매시간 지난 30분의 스냅샷을 찍습니다.
    - Count query results - 쿼리에서 반환된 행의 개수를 세려면 이 옵션을 켭니다. 이 옵션이 꺼져 있으면 쿼리는 값이 하나인 행 하나를 반환해야 합니다.
1. 기록된 쿼리 테스트 버튼을 클릭하여 기록된 쿼리를 테스트합니다.
1. `Start recording query`를 클릭하여 쿼리 기록을 시작합니다.

### 기록된 쿼리 추가하기

대시보드의 패널에 기존의 기록된 쿼리를 추가할 수 있습니다. 추가하는 기록된 쿼리마다 Prometheus 쿼리 `generated_recorded_query_name{id="generated_id", name="recorded query name"}`가 만들어집니다. 만들어진 Prometheus 쿼리는 기록된 쿼리가 수집한 모든 스냅샷을 반환합니다.

1. 대시보드에서 기록된 쿼리를 추가할 패널로 이동합니다.
1. 쿼리 아래에 있는 `+ Recorded query` 버튼을 클릭합니다.
1. 기록된 쿼리를 데이터 소스별로 필터링하려면 데이터 소스 필터 드롭다운 메뉴에서 데이터 소스를 선택합니다.
1. 기록된 쿼리의 `Add` 버튼을 클릭하여 패널에 추가합니다.

기록된 쿼리를 패널에 추가하면 패널 데이터 소스가 `-- Mixed --`가 됩니다. 기록된 쿼리는 기록된 쿼리 이름과 일치하는 이름 레이블이 있는 `Prometheus` 쿼리로 표시됩니다. `Prometheus` 데이터 소스에 대해 자세히 알아보려면 [Prometheus](../../datasources/prometheus/index.md)를 참고하세요.

기록된 쿼리를 추가한 뒤 `Prometheus` 데이터 소스 대신 `-- Mixed --` 데이터 소스를 사용하는 쿼리가 나타나면, 기록된 쿼리에 대한 Prometheus 원격 쓰기 대상이 설정되지 않았다는 의미일 수 있습니다. 원격 쓰기 지점을 설정하려면 [원격 쓰기 대상](#remote-write-target)을 참고하세요.

### 기록된 쿼리 관리하기

기록된 쿼리는 Preferences의 Recorded queries 탭에서 일시 중지하거나 활성화하고 삭제할 수 있습니다. 기록된 쿼리를 삭제하면 Grafana에서는 제거되지만 Prometheus에 수집된 정보는 그대로 남습니다. 기록된 쿼리를 일시 중지하면 다시 시작할 때까지 새 데이터 포인트를 수집하지 않습니다.

### 원격 쓰기 대상

원격 쓰기 대상은 기록된 쿼리의 데이터 포인트가 기록되는 Prometheus 데이터 소스입니다. 원격 쓰기가 활성화된 Prometheus가 필요하며, 이 Prometheus에 대한 데이터 소스를 만들어야 합니다.

Preferences의 Recorded Queries 탭 오른쪽 상단에서 `Edit Remote Write Target`을 클릭하여 원격 쓰기 대상을 편집할 수 있습니다. 원격 쓰기가 활성화된 Prometheus 데이터 소스를 선택하고 원격 쓰기 경로를 입력하세요.
