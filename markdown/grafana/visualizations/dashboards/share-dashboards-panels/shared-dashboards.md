<!-- 원문: https://grafana.com/docs/grafana/latest/visualizations/dashboards/share-dashboards-panels/shared-dashboards/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 외부 공유 대시보드

!!! note

    이 기능은 이전에 **Public dashboards**라고 불렸습니다.

외부 공유 대시보드를 사용하면 누구와나 Grafana 대시보드를 공유할 수 있습니다. Grafana 조직에 대한 접근 권한 없이도 대시보드를 모두에게 공개하려는 경우에 유용합니다.

대시보드를 변경했다면 공유하기 전에 변경 사항을 저장했는지 확인하세요.

공개 대시보드를 만들려면 Admin이거나, `dashboards.public:write` 권한 또는 `fixed:dashboards.public:write` [RBAC 역할](https://grafana.com/docs/grafana/latest/administration/roles-and-permissions/access-control/rbac-fixed-basic-role-definitions/#fixed-role-definitions)이 있어야 합니다.

!!! warning

    대시보드를 외부에 공유하면 대시보드에서 사용하는 데이터 소스에 대한 쿼리가 많이 발생할 수 있습니다.
    이는 Enterprise [캐싱](../../../administration/data-source-management/index.md#query-and-resource-caching) 및/또는 속도 제한 기능을 사용하여 완화할 수 있습니다.

## 공유 대시보드 목록

**Dashboards > Shared dashboards**로 이동하면 외부에 공유된 모든 대시보드의 목록을 한곳에서 볼 수 있습니다. 목록의 각 대시보드에 대해 페이지에 다음이 표시됩니다.

- 외부 공유 버전의 대시보드를 보는 링크
- 공유 대시보드 설정 링크
- 외부 대시보드에 대한 접근을 일시 중지하거나 취소하는 옵션

대시보드의 이름을 클릭하여 내부에서 대시보드로 이동할 수도 있습니다.

## 대시보드 외부 공유에 대한 중요 참고 사항

- URL이 있는 사람은 누구나 대시보드에 접근할 수 있습니다.
- 외부 공유 대시보드는 읽기 전용입니다.
- 외부 공유 대시보드를 통해 데이터 소스에 임의의 쿼리를 실행할 수 **없습니다**. 외부 공유 대시보드는 원래 대시보드에 저장된 쿼리만 실행할 수 있습니다.

## 특정 사용자와 외부로 공유하기

!!! note

    이 기능은 이전에 **email sharing**이라고 불렸습니다.

    [Grafana Enterprise](../../../introduction/grafana-enterprise.md)와 [Grafana Cloud](https://grafana.com/docs/grafana-cloud)에서 사용할 수 있습니다.

!!! note

    특정 사용자와의 외부 공유는 현재 [비공개 미리 보기](https://grafana.com/docs/release-life-cycle/#private-preview) 상태입니다. 이 기능을 활성화하려면 지원팀에 문의하세요.

    이 기능은 정식 출시되면 비용이 발생합니다.

특정 외부 사용자와 대시보드를 공유하려면 이메일로 링크를 보낼 수 있습니다. 특정 사용자와만 대시보드를 공유하려는 경우 이 옵션을 사용합니다. 이메일로 대시보드를 공유하면 받는 사람은 **1시간** 동안 유효한 일회용 링크를 받습니다. 링크를 사용하면 보는 사람은 **30일** 동안 공유 대시보드에 접근할 수 있습니다.

특정 사용자와 대시보드를 공유하려면 다음 단계를 따르세요.

1. 기본 메뉴에서 **Dashboards**를 클릭합니다.
1. 공유하려는 대시보드를 클릭합니다.
1. 오른쪽 위 모서리의 **Share** 드롭다운 목록을 클릭하고 **Share externally**를 선택합니다.

    **Share externally** 서랍이 열립니다.

1. **Link access** 드롭다운 목록에서 **Only specific people**을 선택합니다.
1. 사용자를 추가하려면 결제가 필요함을 이해했음을 확인하는 확인란을 클릭합니다.
1. **Accept**를 클릭합니다.
1. **Invite** 필드에 초대하려는 사람의 이메일 주소를 입력하고 **Invite**를 클릭합니다. 초대하려는 모든 사람에 대해 이 과정을 반복합니다.

    한 번에 한 사람만 초대할 수 있습니다.

1. (선택 사항) 다음 옵션을 설정합니다.
    - **Enable time range** - 링크에 접근하는 사람이 시간 범위를 변경할 수 있게 합니다. 이 설정 화면에는 대시보드의 기본 시간 범위가 표시됩니다.
    - **Display annotations** - 링크에 접근하는 사람이 대시보드 어노테이션을 볼 수 있게 합니다. 대시보드가 태그 기반 어노테이션 쿼리를 사용하면 조직의 다른 대시보드에 있는 어노테이션도 보일 수 있습니다. [제한 사항](#limitations)을 참고하세요.
1. (선택 사항) **Copy external link**를 클릭하고 복사한 URL을 외부 사용자에게 보냅니다.
1. 오른쪽 위 모서리의 **X**를 클릭하여 공유 서랍을 닫습니다.

대시보드를 외부에 공유하면 대시보드 헤더에 **Public** 레이블이 표시됩니다.

### 접근을 요청하는 뷰어

접근 권한이 없는 뷰어가 공유 대시보드로 이동하려고 하면 이메일을 제공하여 접근을 요청하라는 메시지가 표시됩니다. 제공한 이메일이 이미 공유 대시보드를 보도록 초대되었고 취소되지 않았으면 새 일회용 링크가 있는 이메일을 받습니다.

### 뷰어의 접근 취소하기

[외부 대시보드 링크에 대한 접근 업데이트하기](#update-access-to-an-external-dashboard-link)의 단계를 사용하여 전체 대시보드에 대한 접근을 취소할 수 있지만, 특정 사용자의 대시보드 접근을 취소할 수도 있습니다.

뷰어의 접근을 취소하려면 다음 단계를 따르세요.

1. 기본 메뉴에서 **Dashboards**를 클릭합니다.
1. 공유하려는 대시보드를 클릭합니다.
1. 오른쪽 위 모서리의 **Share** 드롭다운 목록을 클릭하고 **Share externally**를 선택합니다.
1. 열리는 **Share externally** 서랍에서 접근을 취소하려는 뷰어의 이메일 주소 옆에 있는 메뉴 아이콘(점 세 개)을 클릭합니다.
1. **Revoke access**를 클릭합니다.
1. 오른쪽 위 모서리의 **X**를 클릭하여 공유 서랍을 닫습니다.

뷰어는 즉시 대시보드에 접근할 수 없게 되며 가지고 있던 기존 일회용 링크도 사용할 수 없습니다.

### 뷰어 다시 초대하기

뷰어를 다시 초대하려면 다음 단계를 따르세요.

1. 기본 메뉴에서 **Dashboards**를 클릭합니다.
1. 공유하려는 대시보드를 클릭합니다.
1. 오른쪽 위 모서리의 **Share** 드롭다운 목록을 클릭하고 **Share externally**를 선택합니다.
1. 열리는 **Share externally** 서랍에서 다시 초대하려는 뷰어의 이메일 주소 옆에 있는 메뉴 아이콘(점 세 개)을 클릭합니다.
1. **Resend invite**를 클릭합니다.
1. 오른쪽 위 모서리의 **X**를 클릭하여 공유 서랍을 닫습니다.

뷰어는 새 일회용 링크가 있는 이메일을 받습니다. 이렇게 하면 해당 뷰어에게 이전에 발급된 모든 링크가 무효화됩니다.

### 공유 대시보드 사용자 보기

이메일로 보낸 링크를 통해 외부 공유 대시보드에 접근한 사용자 목록을 보려면 다음 단계를 따르세요.

1. 기본 메뉴에서 **Administration**을 클릭합니다.
1. **Users and access** > **Users**를 선택합니다.
1. **Users** 페이지에서 **Shared dashboard users** 탭을 클릭합니다.

이 화면에서 다음을 볼 수 있습니다.

- 사용자가 대시보드에서 활동한 가장 이른 시간
- 공유 대시보드에 마지막으로 접근한 시간
- 접근할 수 있는 대시보드
- 사용자의 역할

이 탭에서 모든 공유 대시보드에 대한 사용자의 접근을 취소할 수도 있습니다.

### 접근 제한 사항

일회용 링크는 브라우저 쿠키를 사용하므로, 뷰어가 이러한 링크를 통해 접근 권한을 받으면 링크를 사용한 브라우저에서만 접근할 수 있습니다.

한 뷰어가 하나의 대시보드에 대해 유효한 일회용 링크를 여러 개 생성할 수 없습니다. 뷰어에게 새 일회용 링크가 발급되면 이전 링크는 모두 무효화됩니다.

Grafana 사용자에게 상위 대시보드에 대한 읽기 권한이 있으면 접근 권한을 별도로 받지 않아도 외부 공유 대시보드를 볼 수 있습니다.

## 링크가 있는 모든 사람에게 외부로 공유하기

링크가 있는 사람은 누구나 접근할 수 있도록 대시보드를 공유하려면 다음 단계를 따르세요.

1. 기본 메뉴에서 **Dashboards**를 클릭합니다.
1. 공유하려는 대시보드를 클릭합니다.
1. 오른쪽 위 모서리의 **Share** 드롭다운 목록을 클릭하고 **Share externally**를 선택합니다.

    **Share externally** 서랍이 열립니다.

1. **Link access** 드롭다운 목록에서 **Anyone with the link**를 선택합니다.
1. 전체 대시보드가 공개됨을 이해했음을 확인하는 확인란을 클릭합니다.
1. **Accept**를 클릭합니다.
1. (선택 사항) 다음 옵션을 설정합니다.
    - **Enable time range** - 링크에 접근하는 사람이 시간 범위를 변경할 수 있게 합니다. 이 설정 화면에는 대시보드의 기본 시간 범위가 표시됩니다.
    - **Display annotations** - 링크에 접근하는 사람이 대시보드 어노테이션을 볼 수 있게 합니다. 대시보드가 태그 기반 어노테이션 쿼리를 사용하면 조직의 다른 대시보드에 있는 어노테이션도 보일 수 있습니다. [제한 사항](#limitations)을 참고하세요.
1. 오른쪽 위 모서리의 **X**를 클릭하여 공유 서랍을 닫습니다.

이제 접근을 일시 중지하거나 취소할 때까지 링크가 있는 사람은 누구나 대시보드에 접근할 수 있습니다.

대시보드를 외부에 공유하면 대시보드 헤더에 **Public** 레이블이 표시됩니다.

### 외부 대시보드 링크에 대한 접근 업데이트하기

다음 단계를 따라 외부 공유 대시보드 링크에 대한 접근을 업데이트할 수 있습니다.

1. 기본 메뉴에서 **Dashboards**를 클릭합니다.
1. 공유하려는 대시보드를 클릭합니다.
1. 오른쪽 위 모서리의 **Share** 드롭다운 목록을 클릭하고 **Share externally**를 선택합니다.
1. 열리는 **Share externally** 서랍에서 다음 중 하나를 수행합니다.
    - **Pause access**를 클릭하면 사람들이 대시보드에 접근할 수 없지만 링크는 유지됩니다.
    - **Resume access**를 클릭하면 사람들이 대시보드에 다시 접근할 수 있습니다.
    - **Revoke access**를 클릭하면 새 외부 링크를 생성하지 않는 한 사람들이 대시보드에 접근할 수 없습니다. 링크를 취소할 것인지 확인합니다.
1. 오른쪽 위 모서리의 **X**를 클릭하여 공유 서랍을 닫습니다.

## 공유 대시보드 사용량 평가하기

!!! note

    [Grafana Enterprise](../../../introduction/grafana-enterprise.md)와 [Grafana Cloud](https://grafana.com/docs/grafana-cloud)에서 사용할 수 있습니다.

대시보드 헤더의 인사이트 아이콘을 클릭하여 외부 공유 대시보드에 대한 사용량 분석을 확인할 수 있습니다.

[그림: 대시보드 인사이트 아이콘](https://grafana.com/media/docs/grafana/dashboards/screenshot-dashboard-insights-icon-11.2.png)

제공되는 정보의 종류에 대해서는 [대시보드 인사이트 문서](https://grafana.com/docs/grafana/latest/visualizations/dashboards/assess-dashboard-usage/#dashboard-insights)에서 더 알아보세요.

## 지원되는 데이터 소스

외부 공유 대시보드는 `plugin.json`에서 `backend`와 `alerting` 프로퍼티가 모두 true로 설정된 모든 데이터 소스에서 동작*해야* 합니다. 하지만 플러그인 개발자가 이 기능을 재정의할 수 있으므로 항상
보장되지는 않습니다. 다음 목록에는 외부 공유 대시보드에서 동작하는 것으로 확인된 데이터 소스와, 동작해야 하지만 호환되는 것으로 확인되지 않은 데이터 소스가 포함됩니다.

### 확인됨

- ClickHouse
- CloudWatch
- Elasticsearch
- Infinity
- InfluxDB
- Loki
- Microsoft SQL Server
- MongoDB
- MySQL
- Oracle Database
- PostgreSQL
- Prometheus
- Redis
- SQLite

### 지원되지 않음

- DynamoDB
- Dynatrace
- Graphite
- Google Sheets
- Tempo
- Zabbix

### 확인되지 않음

- Altinity plugin for ClickHouse
- Amazon Athena
- Amazon Redshift
- Amazon Timestream
- Apache Cassandra
- AppDynamics
- Azure Data Explorer Datasource
- Azure Monitor
- CSV
- DB2 Datasource
- Databricks
- Datadog
- Dataset
- Druid
- GitHub
- Google BigQuery
- Grafana for YNAB
- Honeycomb
- Jira
- Mock
- Neo4j Datasource
- New Relic
- OPC UA (Unified Architecture)
- Open Distro for Elasticsearch
- OpenSearch
- OpenTSDB
- Orbit
- SAP HANA®
- Salesforce
- Sentry
- ServiceNow
- Snowflake
- Splunk
- Splunk Infrastructure Monitoring
- Sqlyze data source
- TDengine
- Vertica
- Wavefront
- X-Ray
- kdb+
- simple grpc data source

## 제한 사항

- 프런트엔드 데이터 소스를 사용하는 패널은 데이터를 가져오지 못합니다.
- 변수와 변수가 포함된 쿼리는 지원되지 않습니다.
- exemplar는 패널에서 생략됩니다.
- `-- Grafana --` 데이터 소스를 쿼리하고 쿼리 유형 `Annotations & Alerts`를 사용하는 어노테이션만 지원됩니다.
- 조직 어노테이션은 지원되지 않습니다.
- **Filter by Tags**와 함께 `-- Grafana --` 데이터 소스를 사용하는 태그 기반 어노테이션 쿼리는 공유 대시보드만이 아니라 조직의 *모든 대시보드*에서 일치하는 어노테이션을 반환합니다. 즉 외부에 공유되지 않은 대시보드의 어노테이션이 공유 대시보드를 보는 모든 사람에게 보일 수 있습니다. 이는 의도된 동작입니다. 공유 대시보드에서 태그 기반 어노테이션 쿼리를 사용한다면 조직의 다른 대시보드에 있는 어노테이션이 외부 뷰어에게 노출되어도 괜찮은지 확인하세요.
- Grafana Live와 실시간 이벤트 스트림은 지원되지 않습니다.
- 라이브러리 패널은 지원되지 않습니다.
- 리버스 프록시 기능을 사용하는 데이터 소스는 지원되지 않습니다.

## 사용자 지정 브랜딩

Grafana Enterprise 고객은 사용자 지정 브랜딩을 사용하여 외부 공유 대시보드 바닥글의 모양을 변경할 수 있습니다. 자세한 내용은 [사용자 지정 브랜딩](https://grafana.com/docs/grafana/latest/setup-grafana/configure-grafana/configure-custom-branding/)을 참고하세요.
