<!-- 원문: https://grafana.com/docs/grafana/latest/whatsnew/whats-new-in-v7-1/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Grafana v7.1의 새로운 기능

이 문서에는 Grafana v7.1의 릴리스 노트가 포함되어 있습니다. 모든 세부 정보는 전체 [CHANGELOG.md](https://github.com/grafana/grafana/blob/main/CHANGELOG.md)를 읽어 보세요.

주요 내용은 다음과 같습니다.

- [**Influx 데이터 소스의 Flux 및 InfluxDB 2.x 지원**](#influx-data-source)
- [**쿼리 기록 검색**](#query-history-search)
- [**Explore 모드 통합**](#explore-modes-unified)
- [**Elasticsearch - Explore에서 다른 데이터 소스로 연결**](#internal-links-for-elasticsearch)
- [**새 테이블 패널의 Merge on time 변환**](#transformations)
- [**통계 패널 텍스트 모드**](#stat-panel-text-mode)
- [**시간 범위 선택기 업데이트**](#time-range-picker-update)
- [**앱 프로비저닝**](#provisioning-of-apps)
- [**Azure Monitor 데이터 소스**](#azure-monitor-data-source)
- [**Google Cloud Monitoring(이전 이름 Google Stackdriver) 데이터 소스의 딥 링크**](#deep-linking-for-google-cloud-monitoring-formerly-named-google-stackdriver-data-source)
- [**Grafana Enterprise 기능**](#grafana-enterprise-features)
    - [**HashiCorp Vault를 사용한 시크릿 관리**](#support-for-hashicorp-vault)
    - [**보고서의 월간 일정**](#support-for-monthly-schedules-in-reports)

## Influx 데이터 소스

Flux와 Influx v2에 대한 지원이 추가되었습니다. InfluxData 블로그 게시물 [How to Build Grafana Dashboards with InfluxDB, Flux and InfluxQL](https://www.influxdata.com/blog/how-grafana-dashboard-influxdb-flux-influxql/)에서 변경 사항을 자세히 설명합니다.

## 쿼리 기록 검색

Grafana v 7.1에서는 쿼리 기록에 검색 기능을 도입합니다. 쿼리와 댓글 전체를 검색할 수 있습니다. 시간 필터와 데이터 소스 필터를 함께 사용할 때 특히 유용합니다. [쿼리 기록은 여기](../visualizations/explore/index.md#query-history)에서 자세히 알아보세요.

[그림: 쿼리 기록 검색](https://grafana.com/static/img/docs/v71/query_history_search.gif)

## Explore 모드 통합

Grafana 7.1에는 Explore의 주요 변경 사항이 포함되어 있습니다. 쿼리 모드 선택기가 제거됩니다.

많은 데이터 소스는 응답에 시계열 데이터가 포함되어 있는지 로그 데이터가 포함되어 있는지를 Grafana에 알려 줍니다. Explore는 이 정보를 사용하여 해당 데이터에 어떤 시각화를 사용할지 선택합니다. 따라서 실행하려는 쿼리 유형에 따라 Logs 모드와 Metrics 모드를 번갈아 전환할 필요가 없습니다.

## Elasticsearch의 내부 링크

Elasticsearch의 새로운 내부 링크 기능을 사용하면 로그에서 다른 데이터 소스로 연결할 수 있습니다. 이제 Elastic 설정에서 다른 데이터 소스를 가리키는 링크를 만들 수 있습니다(Loki의 기존 기능과 유사). 예를 들어 로그의 traceID 필드를 사용하여 Jaeger 같은 트레이싱 데이터 소스의 트레이스로 연결할 수 있습니다.

## 변환

여러 시계열 또는 테이블 결과를 결합할 수 있는 새로운 **Merge on time** 변환을 추가했습니다. 조인 변환과 달리 시간 값이 정렬되지 않거나 일치하지 않는 경우에도 결과를 하나의 테이블로 결합합니다.

7.0에서 도입된 새 테이블 패널에는 이전 테이블 패널에 있던 몇 가지 기능이 빠져 있었습니다. 이 기능과 임시 필터링이 추가되면서 새 테이블 패널은 이전 테이블 패널과 동등한 기능을 갖추게 되었습니다.

## 새 테이블 패널의 임시 필터링

템플릿 변수를 정의하지 않고도 쿼리에 필터를 자동으로 추가하는 방법인 [임시 필터링](../visualizations/dashboards/variables/add-template-variables.md#add-ad-hoc-filters)이 이제 새 테이블 패널에서 지원됩니다.

## 통계 패널 텍스트 모드

[통계 패널](../visualizations/panels-visualizations/visualizations/stat/index.md#text-mode)에 표시할 텍스트를 제어하는 새로운 **Text mode** 옵션이 있습니다.

기본적으로 통계 패널은 다음을 표시합니다.

- 단일 시리즈 또는 필드의 경우 값만 표시합니다.
- 여러 시리즈 또는 필드의 경우 값과 이름을 모두 표시합니다.

Text mode 옵션을 사용하여 패널이 렌더링하는 텍스트를 제어할 수 있습니다. 값은 중요하지 않고 이름과 색상만 중요하다면 `Text mode`를 **Name**으로 변경하세요. 값은 여전히 색상을 결정하는 데 사용되며 툴팁에 표시됩니다.

[그림: 통계 패널](https://grafana.com/static/img/docs/v71/stat-panel-text-modes.png)

## 앱 프로비저닝

Grafana v7.1은 앱 플러그인의 프로비저닝 지원을 추가합니다. 이를 통해 설정 파일을 사용하여 앱 플러그인을 설정하고 활성화/비활성화할 수 있습니다. 앱 프로비저닝에 대한 자세한 내용은 [플러그인 프로비저닝](../administration/provisioning/index.md#plugins)을 참고하세요.

## Azure Monitor 데이터 소스

Azure Monitor 데이터 소스의 모든 서비스에 다중 차원 지원이 추가되었습니다. 즉, 이제 시계열 쿼리에서 둘 이상의 차원으로 그룹화할 수 있습니다. Kusto 기반 서비스인 Log Analytics와 Application Insights Analytics에서는 여러 차원뿐 아니라 여러 메트릭도 선택할 수 있습니다.

또한 Application Insights Analytics의 Raw Edit 모드는 데이터 소스 드롭다운의 새 서비스로 대체되었으며, 이름은 Insights Analytics입니다. 새 쿼리 편집기는 Log Analytics와 동일한 방식으로 동작합니다.

## Google Cloud Monitoring(이전 이름 Google Stackdriver) 데이터 소스의 딥 링크

Grafana 7.1의 새로운 기능은 [Grafana 패널에서 Google Cloud Console의 Metrics Explorer로 연결하는 딥 링크](../datasources/google-cloud-monitoring/index.md#deep-linking-from-grafana-panels-to-the-metrics-explorer-in-google-cloud-console)입니다. 패널에서 시계열을 클릭하면 View in Metrics explorer in Google Cloud Console 링크가 있는 컨텍스트 메뉴가 표시됩니다. 이 링크를 클릭하면 Monitoring Google Cloud Console에서 Metrics explorer가 열리고 그곳에서 Grafana 패널의 쿼리가 실행됩니다.

## 시간 범위 선택기 업데이트

7.1에서는 대시보드의 시간 범위 선택기를 업데이트하여 시간대를 선택할 수 있게 합니다. 더 이상 대시보드의 시간대를 변경하기 위해 대시보드 설정으로 이동할 필요가 없습니다.

시간대 선택기 자체의 UX도 개선되었습니다. 이제 국가 또는 도시 이름, 시간대 약어, UTC 오프셋을 사용하여 시간대를 검색할 수 있습니다.

## Grafana Enterprise 기능

일반 기능은 Grafana Enterprise 에디션 소프트웨어에 포함되어 있습니다.

### HashiCorp Vault 지원

이제 HashiCorp Vault를 사용하여 Grafana Enterprise의 설정과 프로비저닝에 필요한 시크릿을 가져올 수 있습니다. HashiCorp Vault에 대한 자세한 내용은 [vault](../setup-grafana/configure-security/configure-database-encryption/integrate-with-hashicorp-vault/index.md)를 참고하세요.

### 보고서의 월간 일정 지원

Grafana Enterprise 7.1에서는 [월간 일정](../visualizations/dashboards/create-reports/index.md#2-schedule)에 따라 보고서를 생성할 수 있습니다.

## 변경 로그

새로운 기능, 변경 사항, 버그 수정의 전체 목록은 [CHANGELOG.md](https://github.com/grafana/grafana/blob/main/CHANGELOG.md)를 확인하세요.
