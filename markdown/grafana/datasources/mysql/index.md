<!-- 원문: https://grafana.com/docs/grafana/latest/datasources/mysql/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# MySQL 데이터 소스

MySQL 데이터 소스를 사용하면 MySQL과 [MariaDB](https://mariadb.org/) 또는 [Percona Server](https://www.percona.com/) 같은 MySQL 호환 데이터베이스의 데이터를 쿼리하고 시각화할 수 있습니다.
대시보드를 만들고, SQL 데이터를 탐색하고, MySQL 기반 워크로드를 실시간으로 모니터링하는 데 사용하세요.

이 데이터 소스는 Grafana에 기본으로 포함되어 제공됩니다. Grafana OSS와 Grafana Enterprise에 모두 미리 설치되어 있으므로 따로 설치할 것이 없습니다. Grafana 13.2부터는 Grafana 릴리스와 독립적으로 업데이트되는 독립형 플러그인으로 패키징됩니다. 자세한 내용은 [플러그인 업데이트](#plugin-updates)를 참고하세요.

Grafana MySQL 데이터 소스 플러그인 사용에 대해 더 알아보려면 다음 동영상을 시청하세요. [동영상](https://www.youtube.com/watch?v=p_RDHfHS-P8)

[Grafana Play: MySQL 개요](https://play.grafana.org/d/dbg1erw7kech6oe/placeholder-dashboard)

## 지원되는 데이터베이스 {#supported-databases}

이 데이터 소스는 다음 MySQL 호환 데이터베이스를 지원합니다.

- MySQL 5.7 이상
- MariaDB 10.5 이상
- Percona Server 5.7 이상
- Amazon Aurora MySQL
- Azure Database for MySQL
- Google Cloud SQL for MySQL

최적의 호환성을 위해 Grafana는 데이터베이스의 사용 가능한 최신 버전을 사용할 것을 권장합니다.

## 주요 기능

MySQL 데이터 소스는 다음을 지원합니다.

- **시계열 쿼리:** 내장 시간 그룹화 매크로를 사용하여 시간에 따른 메트릭을 시각화합니다.
- **테이블 쿼리:** 모든 유효한 SQL 쿼리의 결과를 테이블 형식으로 표시합니다.
- **템플릿 변수:** 변수 기반 쿼리로 동적 대시보드를 만듭니다.
- **어노테이션:** MySQL의 이벤트를 대시보드 그래프에 겹쳐 표시합니다.
- **경보:** MySQL 쿼리 결과를 기반으로 경보를 만듭니다.
- **매크로:** 시간 필터링과 그룹화를 위한 내장 매크로로 쿼리를 단순하게 만듭니다.

## 시작하기

다음 문서는 MySQL 데이터 소스를 시작하는 데 도움이 됩니다.

- [MySQL 데이터 소스 설정하기](configure/index.md)
- [MySQL 쿼리 편집기](https://grafana.com/docs/grafana/latest/datasources/mysql/query-editor/)
- [MySQL 템플릿 변수](template-variables/index.md)
- [MySQL 어노테이션](annotations/index.md)
- [MySQL 경보](alerting/index.md)
- [MySQL 데이터 소스 문제 해결하기](https://grafana.com/docs/grafana/latest/datasources/mysql/troubleshooting/)

## 플러그인 업데이트

Grafana 13.2부터 MySQL 데이터 소스는 Grafana OSS와 Grafana Enterprise에 모두 미리 설치된 독립형 플러그인입니다. 이를 통해 Grafana 릴리스와 독립적으로 더 자주 업데이트할 수 있습니다. Grafana는 서버를 다시 시작할 때마다 플러그인 카탈로그를 자동으로 확인하고 최신 버전을 설치합니다.

이 동작을 조정하려면 다음과 같이 합니다.

- **자동 업데이트 끄기:** [설정 파일](https://grafana.com/docs/grafana/latest/setup-grafana/configure-grafana/)에서 `preinstall_auto_update`를 `false`로 설정합니다.
- **수동으로 업데이트하기:** Grafana를 재시작하지 않고 언제든지 **Administration > Plugins** 페이지에서 업데이트합니다.

독립형 플러그인에는 Grafana 12.3.0 이상이 필요합니다. Grafana 13.1 이하에 번들로 포함된 MySQL 데이터 소스는 이전처럼 계속 작동합니다. 이러한 버전은 이 변경의 영향을 받지 않습니다.

Grafana 12.3.x부터 13.1.x까지를 실행하는 사용자는 Grafana 13.2로 업그레이드하기 전에 최신 기능을 원하면 플러그인 카탈로그에서 독립형 플러그인을 설치할 수 있습니다. Grafana 12.3.x부터 13.1.x까지에서 독립형 플러그인을 사용하려면 [설정 파일](https://grafana.com/docs/grafana/latest/setup-grafana/configure-grafana/)에 다음을 추가합니다.

```ini
[plugin.mysql]
as_external = true

[plugins]
; Install the latest version on startup:
preinstall_sync = mysql
; Or install a specific version:
; preinstall_sync = mysql@<version>
```

## 추가 자료

MySQL 데이터 소스를 설정한 후 다음을 수행할 수도 있습니다.

- 매우 다양한 [시각화](../../visualizations/panels-visualizations/visualizations/index.md)를 만듭니다.
- [템플릿과 변수](../../visualizations/dashboards/variables/index.md)를 설정하고 사용합니다.
- [변환](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/query-transform-data/transform-data/)을 추가합니다.
- [쿼리 캐싱](../../administration/data-source-management/index.md#query-and-resource-caching)으로 성능을 최적화합니다.

## 미리 구성된 대시보드

MySQL 서버의 성능 메트릭(연결, 쿼리, 복제 등)을 모니터링하려는 경우 Grafana는 MySQL 통합을 통해 미리 구성된 대시보드를 제공합니다.

- **MySQL Overview** - MySQL 서버의 주요 성능 메트릭입니다.
- **MySQL Logs** - 문제 해결을 위한 로그 분석입니다.

MySQL 통합은 Prometheus MySQL Exporter를 사용하여 서버 메트릭을 수집하며 미리 구성된 경보 규칙 15개를 포함합니다.

이러한 대시보드를 사용하려면 다음을 수행합니다.

1. Grafana Cloud에서 **Connections** > **Add new connection**으로 이동합니다.
1. **MySQL**을 검색하고 MySQL 통합을 선택합니다.
1. 설정 지침에 따라 MySQL Exporter를 설치합니다.
1. 통합 페이지에서 미리 구성된 대시보드를 가져옵니다.

더 많은 MySQL 대시보드는 [Grafana 대시보드 카탈로그](https://grafana.com/grafana/dashboards/?search=mysql)에서 찾아보세요.

!!! note

    MySQL 통합은 Prometheus 메트릭을 사용하여 MySQL *서버*를 모니터링합니다. 여기에서 설명하는 MySQL *데이터 소스*는 MySQL 테이블 *안에* 저장된 데이터를 쿼리합니다. 이 둘은 서로 다른 사용 사례를 위한 상호 보완적인 기능입니다.

## Grafana CLI로 쿼리하기

Grafana CLI인 `gcx`를 사용하여 명령줄과 AI 코딩 에이전트에서 이 데이터 소스를 쿼리할 수 있습니다. `gcx`는 사용자와 에이전트에게 Grafana 데이터 소스에 대한 구조화된 터미널 기반 접근을 제공하며, 이는 자동화와 에이전트 주도 조사에 유용합니다.

`gcx`는 Grafana Cloud와 Grafana OSS 또는 Enterprise v12 이상을 지원합니다. 쿼리하기 전에 `gcx`를 설치하고 인증하세요. 설치, 설정, 전체 명령 레퍼런스는 [`gcx` CLI 문서](https://grafana.com/docs/grafana/latest/ai-tools/grafana-cli/gcx/)를 참고하세요.

예를 들어 MySQL 데이터 소스를 탐색하고 쿼리하려면 `gcx datasources mysql` 명령을 사용합니다.

```sh
# List tables and views, or filter to a single database
gcx datasources mysql list-tables -d <DATASOURCE_UID>
gcx datasources mysql list-tables -d <DATASOURCE_UID> --database mydb

# Show the columns of a table
gcx datasources mysql describe-table orders -d <DATASOURCE_UID>

# Run a SQL query (server-side macros like $__timeFilter are supported)
gcx datasources mysql query -d <DATASOURCE_UID> 'SELECT * FROM events WHERE $__timeFilter(created_at)' --since 1h
```

`<DATASOURCE_UID>`를 MySQL 데이터 소스의 UID로 바꿉니다. `gcx` 컨텍스트에 `datasources.mysql`이 설정되어 있으면 `-d` 플래그를 생략할 수 있습니다. `query` 명령은 `$__timeFilter`와 `$__timeGroup` 같은 Grafana 서버 측 매크로를 지원하며, `list-tables`와 `describe-table`은 스키마를 탐색하는 데 도움이 됩니다. 데이터베이스와 테이블 이름은 정확히 일치해야 하며 대소문자를 구분합니다.

## 관련 데이터 소스

- [PostgreSQL](../postgres/index.md) - PostgreSQL 데이터베이스용입니다.
- [Microsoft SQL Server](https://grafana.com/docs/grafana/latest/datasources/mssql/) - Microsoft SQL Server 및 Azure SQL 데이터베이스용입니다.
