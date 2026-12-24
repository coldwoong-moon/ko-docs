<!-- 원문: https://grafana.com/docs/grafana/latest/datasources/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 데이터 소스

Grafana에서 *데이터 소스*는 Prometheus 서버, Loki 인스턴스, SQL 데이터베이스, 클라우드 모니터링 서비스처럼 데이터를 보관하는 스토리지 백엔드에 대한 연결입니다. Grafana는 데이터 소스를 쿼리하여 저장된 데이터(예: 메트릭, 로그, 트레이스, 프로파일)를 가져온 다음 대시보드와 Explore에서 시각화합니다.

Grafana는 많은 데이터 소스를 기본적으로 지원합니다.
다른 데이터 소스가 필요하면 다양한 데이터 소스 플러그인 중 하나를 설치할 수도 있습니다.
필요한 플러그인이 없으면 사용자 지정 플러그인을 개발할 수 있습니다.

각 데이터 소스에는 소스의 구조에 맞는 사용자 지정 쿼리를 작성하는 *쿼리 편집기*가 함께 제공됩니다.
데이터 소스를 추가하고 설정한 후에는 다음을 비롯한 많은 작업의 입력으로 사용할 수 있습니다.

- [Explore](../visualizations/explore/index.md)로 데이터를 쿼리합니다.
- [패널](../visualizations/panels-visualizations/index.md)에서 데이터를 시각화합니다.
- [경보](../alerting/index.md) 규칙을 만듭니다.

이 문서에서는 일반적으로 데이터 소스를 관리하는 방법과 내장 데이터 소스를 설정하거나 쿼리하는 방법을 설명합니다.

사용할 수 있는 다른 플러그인은 [문서화된 플러그인](https://grafana.com/docs/plugins/) 목록을 참고하거나 [플러그인 카탈로그](https://grafana.com/grafana/plugins/)를 둘러보세요. 사용자 지정 플러그인을 개발하려면 [데이터 소스 플러그인 만들기](#create-a-data-source-plugin)를 참고하세요.

!!! note

    Grafana Cloud에는 Prometheus, Loki, Tempo용으로 미리 설정된 데이터 소스가 포함되어 있어 추가 설정 없이 쿼리를 시작할 수 있습니다. 자세한 내용은 [Grafana Cloud 문서](https://grafana.com/docs/grafana-cloud/)를 참고하세요.

## 데이터 소스 관리하기

[조직 관리자 역할](https://grafana.com/docs/grafana/latest/administration/roles-and-permissions/#organization-roles)을 가진 사용자만 데이터 소스를 추가하거나 제거할 수 있습니다.
관리자로서 Grafana의 데이터 소스 관리 도구에 접근하려면 왼쪽 메뉴에서 **Connections > Data sources**로 이동합니다.

쿼리에 대한 사용자 권한 설정 방법을 포함한 데이터 소스 관리에 대한 자세한 내용은 [관리 문서](../administration/data-source-management/index.md)를 참고하세요.

기본적으로 조직의 모든 사용자는 해당 조직의 모든 데이터 소스를 쿼리할 수 있습니다. [Grafana Enterprise](../introduction/grafana-enterprise.md) 또는 Grafana Cloud에서는 **데이터 소스 권한**을 설정하여 쿼리, 편집, 관리 접근을 특정 사용자, 팀 또는 역할로 제한할 수 있습니다. 자세한 내용은 [데이터 소스 관리 문서](../administration/data-source-management/index.md)를 참고하세요.

## 데이터 소스 추가하기

첫 번째 대시보드를 만들기 전에 데이터 소스를 추가해야 합니다.

!!! note

    조직 관리자 역할을 가진 사용자만 데이터 소스를 추가할 수 있습니다.

**데이터 소스를 추가하려면 다음과 같이 합니다.**

1. 왼쪽 메뉴에서 **Connections**를 클릭합니다.
1. 검색 대화 상자에 특정 데이터 소스의 이름을 입력합니다. **Data source**로 필터링하여 데이터 소스만 볼 수 있습니다.
1. 추가하려는 데이터 소스를 클릭합니다.
1. 해당 데이터 소스의 지침에 따라 데이터 소스를 설정합니다.

데이터 소스 설정 페이지의 옵션을 토글하여 데이터 소스 하나를 **Default**로 표시할 수 있습니다. 기본 데이터 소스는 새 패널을 만들거나, Explore로 이동하거나, 경보 규칙을 만들 때 미리 선택됩니다.

## 쿼리 편집기

각 데이터 소스의 **쿼리 편집기**는 해당 소스의 고유한 기능을 활용하는 쿼리를 작성하도록 도와주는 맞춤형 사용자 인터페이스를 제공합니다.
[대시보드 패널](../visualizations/panels-visualizations/query-transform-data/index.md)이나 [Explore](../visualizations/explore/index.md)에서 쿼리를 만들 때 데이터 소스의 쿼리 편집기를 사용합니다.

쿼리 언어 간의 차이 때문에 각 데이터 소스의 쿼리 편집기는 모양과 기능이 다릅니다.
데이터 소스에 따라 쿼리 편집기가 자동 완성 기능, 메트릭 이름, 변수 제안 또는 시각적 쿼리 작성 인터페이스를 제공할 수 있습니다.

Grafana의 쿼리에 대한 일반 정보와 모든 쿼리 편집기에 공통된 옵션 및 사용자 인터페이스 요소는 [데이터 쿼리 및 변환하기](../visualizations/panels-visualizations/query-transform-data/index.md)를 참고하세요.

## 데이터 소스 프로비저닝하기

Grafana 프로비저닝 시스템을 사용하여 데이터 소스를 코드로 정의하고 관리할 수 있습니다. 이를 통해 Grafana UI 대신 YAML 파일이나 Terraform으로 데이터 소스를 설정할 수 있으며, 이는 자동화된 배포와 버전 관리되는 설정에 유용합니다.

자세한 내용은 [데이터 소스 프로비저닝하기](../administration/provisioning/index.md#data-sources)를 참고하세요.

## 특수 데이터 소스

Grafana에는 세 가지 특수 데이터 소스가 포함되어 있습니다.

### Grafana

이 내장 데이터 소스는 랜덤 워크 데이터를 생성하며 [TestData](https://grafana.com/docs/grafana/latest/datasources/testdata/) 데이터 소스를 폴링할 수 있습니다. 파일을 나열하고 Grafana 설치에서 다른 데이터를 가져올 수도 있어 시각화를 테스트하고 실험을 실행하는 데 유용합니다.

패널 쿼리에서 Grafana 데이터 소스는 쿼리 편집기에서 선택하는 다음 쿼리 유형을 지원합니다.

- **Random walk:** 선택한 시간 범위 내에서 무작위 시계열 신호를 생성합니다. 패널과 시각화를 테스트하는 데 유용합니다.
- **Live measurements:** Grafana Live 채널에서 실시간 측정값을 스트리밍합니다.
- **List public files:** Grafana 설치가 제공하는 공개 리소스의 디렉터리 목록을 보여 줍니다.

대시보드 설정에서 어노테이션 쿼리를 추가하면 Grafana 데이터 소스는 다음 쿼리 유형을 추가로 지원합니다.

- **Annotations and alerts:** Grafana가 관리하는 어노테이션이나 경보를 현재 대시보드 또는 태그로 필터링하여 반환합니다.
- **Time regions:** 업무 시간이나 주말처럼 반복되는 시간 영역을 강조 표시합니다.

**Snapshot** 쿼리 유형은 직접 선택하지 않습니다. Grafana가 대시보드 스냅숏에 캡처된 데이터를 표시하기 위해 자동으로 사용합니다.

### Mixed

이 데이터 소스를 사용하면 같은 패널에서 여러 데이터 소스를 쿼리할 수 있습니다. **Mixed**를 선택하면 추가하는 새 쿼리마다 다른 데이터 소스를 선택할 수 있습니다. 이는 Prometheus의 메트릭과 Loki의 로그처럼 서로 다른 백엔드의 데이터를 하나의 시각화에서 비교하거나 결합하려는 경우에 유용합니다.

각 쿼리는 해당 데이터 소스의 쿼리 편집기를 사용하여 자체 데이터 소스에 대해 실행되며, Grafana는 쿼리를 병렬로 실행합니다. 한 쿼리가 실패해도 나머지는 결과를 반환하며, 실패한 쿼리는 데이터 소스 이름이 표시된 오류를 보고합니다.

다음 동작에 유의하세요.

- 첫 번째 쿼리는 **Mixed**를 선택하기 전에 선택되어 있던 데이터 소스를 사용합니다.
- 기존 쿼리가 **Mixed** 데이터 소스를 사용하도록 변경할 수 없습니다.

[Grafana Play: Mixed Datasources Example](https://play.grafana.org/d/000000100/)

### Dashboard

이 데이터 소스는 같은 대시보드에 있는 다른 패널의 결과 집합을 재사용합니다. **Dashboard** 데이터 소스를 사용하는 패널은 백엔드에 자체 쿼리를 실행하는 대신 *소스 패널*을 가리키고 그 패널이 이미 반환한 데이터로 작업합니다.

같은 대시보드의 다른 패널에 의존하므로 **Dashboard** 데이터 소스는 대시보드 안의 패널을 편집할 때만 사용할 수 있습니다. Explore에는 나타나지 않습니다.

Dashboard 데이터 소스는 다른 패널의 전체 출력을 참조합니다. 단일 패널 안에서 한 쿼리를 다른 쿼리로 연결하지 않으므로, 한 쿼리의 결과를 두 번째 쿼리의 입력으로 넣을 수 없습니다. 참조한 데이터의 모양을 바꾸거나 범위를 좁히려면 Dashboard 데이터 소스를 사용하는 패널에서 [변환](../visualizations/panels-visualizations/query-transform-data/index.md)을 적용하세요.

다음과 같은 경우 Dashboard 데이터 소스를 사용하세요.

- **쿼리 결과 공유:** 여러 패널이 하나의 소스 패널을 가리키게 하면 Grafana가 단일 쿼리를 실행하고 결과를 재사용하므로 백엔드로 전송되는 쿼리 수가 줄어듭니다. 자세한 내용은 [다른 패널과 쿼리 결과 공유하기](../visualizations/panels-visualizations/query-transform-data/share-query/index.md)를 참고하세요.
- **지원되지 않는 데이터 필터링:** 필터 사용을 지원하지 않는 데이터 소스를 사용하는 패널을 참조한 다음 새 패널에서 참조한 데이터를 필터링합니다. 자세한 내용은 [Dashboard 데이터 소스를 사용하여 모든 데이터 필터링하기](../visualizations/dashboards/build-dashboards/filter-group-by/index.md#filter-any-data-using-the-dashboard-data-source)를 참고하세요.

Dashboard 데이터 소스를 설정할 때 다음 옵션을 설정합니다.

- **Source panel:** 결과를 재사용하려는 패널입니다.
- **Data:** 소스 패널의 쿼리 결과를 사용하려면 **All data**를 선택하고, 해당 패널에 연결된 어노테이션만 사용하려면 어노테이션을 선택합니다.

[Grafana Play: Panel as a Data Source](https://play.grafana.org/d/ede8zps8ndb0gc/)

## 내장 핵심 데이터 소스

Grafana에는 다음과 같은 핵심 데이터 소스가 함께 제공되며, 주요 용도별로 정리했습니다.

### 메트릭과 시계열

- [AWS CloudWatch](https://grafana.com/docs/grafana/latest/datasources/aws-cloudwatch/)
- [Azure Monitor](https://grafana.com/docs/grafana/latest/datasources/azure-monitor/)
- [Google Cloud Monitoring](https://grafana.com/docs/grafana/latest/datasources/google-cloud-monitoring/)
- [Graphite](https://grafana.com/docs/grafana/latest/datasources/graphite/)
- [InfluxDB](https://grafana.com/docs/grafana/latest/datasources/influxdb/)
- [OpenTSDB](https://grafana.com/docs/grafana/latest/datasources/opentsdb/)
- [Prometheus](prometheus/index.md)

### 로그

- [Elasticsearch](https://grafana.com/docs/grafana/latest/datasources/elasticsearch/)
- [Loki](https://grafana.com/docs/grafana/latest/datasources/loki/)

### 트레이스

- [Jaeger](https://grafana.com/docs/grafana/latest/datasources/jaeger/)
- [Tempo](https://grafana.com/docs/grafana/latest/datasources/tempo/)
- [Zipkin](https://grafana.com/docs/grafana/latest/datasources/zipkin/)

### 프로파일

- [Pyroscope](https://grafana.com/docs/grafana/latest/datasources/pyroscope/)

### SQL 데이터베이스

- [Microsoft SQL Server (MSSQL)](https://grafana.com/docs/grafana/latest/datasources/mssql/)
- [MySQL](https://grafana.com/docs/grafana/latest/datasources/mysql/)
- [PostgreSQL](https://grafana.com/docs/grafana/latest/datasources/postgres/)

### 경보

- [Alertmanager](https://grafana.com/docs/grafana/latest/datasources/alertmanager/)

### 테스트와 디버깅

- [TestData](https://grafana.com/docs/grafana/latest/datasources/testdata/)

## 추가 데이터 소스 플러그인 추가하기

핵심 Grafana에서 제공하지 않는 추가 데이터 소스를 플러그인으로 추가할 수 있으며, 플러그인은 설치하거나 직접 만들 수 있습니다.

### 플러그인 카탈로그에서 데이터 소스 플러그인 찾기

사용 가능한 데이터 소스 플러그인을 보려면 [플러그인 카탈로그](https://grafana.com/grafana/plugins/?type=datasource)로 이동하여 "Data sources" 필터를 선택합니다.
플러그인 카탈로그에 대한 자세한 내용은 [플러그인 관리](https://grafana.com/docs/grafana/latest/administration/plugin-management/)를 참고하세요.

플러그인 카탈로그의 결과를 Grafana 커뮤니티, Grafana Labs, 파트너가 제공하는 데이터 소스로 더 필터링할 수 있습니다.
[Grafana Enterprise](../introduction/grafana-enterprise.md)를 사용하는 경우 Enterprise에서 지원하는 플러그인으로 필터링할 수도 있습니다.

쿼리 언어와 편집기를 포함한 특정 데이터 소스 플러그인의 기능에 대한 추가 문서는 해당 플러그인 카탈로그 페이지를 참고하세요.

### 데이터 소스 플러그인 만들기

자체 데이터 소스 플러그인을 만들려면 [데이터 소스 플러그인 만들기](https://grafana.com/developers/plugin-tools/tutorials/build-a-data-source-plugin) 튜토리얼과 [플러그인 도구](https://grafana.com/developers/plugin-tools)를 참고하세요.

## 데이터 소스 간에 데이터 연관 짓기

Grafana에서는 서로 다른 데이터 소스의 관련 데이터를 연결하여 조사 중에 한 신호에서 다른 신호로 이동할 수 있습니다. 예를 들어 트레이스 스팬에서 관련 로그로, 또는 로그 줄에서 같은 서비스의 메트릭으로 이동할 수 있습니다.

이러한 링크는 두 가지 방법으로 설정할 수 있습니다.

- **데이터 소스 설정:** Tempo, Jaeger, Zipkin 같은 트레이싱 데이터 소스에는 트레이스-로그, 트레이스-메트릭, 트레이스-프로파일 링크를 위한 내장 설정이 포함되어 있습니다.
- **Correlations:** 임의의 데이터 소스 간에 데이터를 연결하는 규칙을 정의할 수 있는 더 유연한 범용 기능입니다. 자세한 내용은 [상관관계(Correlations)](https://grafana.com/docs/grafana/latest/administration/correlations/)를 참고하세요.

## 데이터 소스 문제 해결하기

데이터 소스에 문제가 발생하면 연결 오류, 인증 실패, 빈 쿼리 결과 같은 일반적인 문제의 해결 방법을 [데이터 소스 문제 해결하기](troubleshooting.md)에서 확인하세요.

각 내장 데이터 소스에는 해당 데이터 소스에 대한 안내를 담은 자체 문제 해결 페이지도 있습니다.

## 다음 단계

데이터 소스를 설정한 후에는 다음을 할 수 있습니다.

- **대시보드 만들기:** 데이터 소스 설정 페이지에서 **Build a dashboard** 드롭다운 목록을 클릭하고 **From suggestions**를 선택하면 데이터 소스 유형에 따라 제안된 대시보드가 있는 대화 상자가 열립니다. 자세한 내용은 [제안에서 대시보드 만들기](../visualizations/dashboards/build-dashboards/create-template-dashboards/index.md) 또는 [대시보드 만들기](../visualizations/dashboards/build-dashboards/create-dashboard/index.md)를 참고하세요.
- **데이터 탐색하기:** 대시보드를 만들지 않고 [Explore](../visualizations/explore/index.md)에서 자유 형식 쿼리를 실행합니다.
- **경보 설정하기:** 데이터가 특정 조건을 충족할 때 알림을 받도록 [경보 규칙](../alerting/index.md)을 만듭니다.
- **템플릿 변수 사용하기:** [템플릿 변수](../visualizations/dashboards/variables/index.md)로 동적이고 재사용 가능한 대시보드를 만듭니다.
- **어노테이션 추가하기:** 그래프에 [어노테이션](../visualizations/dashboards/build-dashboards/annotate-visualizations/index.md)을 겹쳐 이벤트를 표시하고 메트릭과 연관 짓습니다.
- **쿼리 결과 변환하기:** [변환](../visualizations/panels-visualizations/query-transform-data/index.md)을 적용하여 여러 소스의 데이터를 조작하고 결합합니다.
- **쿼리 캐싱 활성화하기:** [쿼리 및 리소스 캐싱](../administration/data-source-management/index.md#query-and-resource-caching)으로 대시보드 성능을 개선하고 백엔드 부하를 줄입니다(Grafana Enterprise와 Grafana Cloud에서 사용 가능).
