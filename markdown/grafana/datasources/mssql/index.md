<!-- 원문: https://grafana.com/docs/grafana/latest/datasources/mssql/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Microsoft SQL Server 데이터 소스

Microsoft SQL Server(MSSQL)는 비즈니스 애플리케이션, 분석, 운영 워크로드에 가장 널리 사용되는 관계형 데이터베이스 중 하나입니다. MSSQL 데이터 소스를 사용하면 데이터 마이그레이션 없이 Grafana에서 기존 SQL Server 인스턴스를 직접 쿼리할 수 있습니다.

이 데이터 소스는 Grafana에 기본으로 포함되어 제공됩니다. Grafana OSS와 Grafana Enterprise에 모두 미리 설치되어 있으므로 따로 설치할 것이 없습니다. Grafana 13.2부터는 Grafana 릴리스와 독립적으로 업데이트되는 독립형 플러그인으로 패키징됩니다. 자세한 내용은 [플러그인 업데이트](#plugin-updates)를 참고하세요.

Microsoft SQL Server 2012 이상, Azure SQL Database, Azure SQL Managed Instance에 연결할 수 있습니다.

## 지원되는 기능

| 기능 | 지원 여부 |
| ----------- | --------- |
| 메트릭 | 예 |
| 경보 | 예 |
| 어노테이션 | 예 |

## 지원되는 버전

| 버전 | 지원 여부 |
| -------------------------- | --------- |
| Microsoft SQL Server 2012+ | 예 |
| Azure SQL Database | 예 |
| Azure SQL Managed Instance | 예 |

Grafana는 최적의 호환성을 위해 사용 가능한 최신 서비스 팩을 사용할 것을 권장합니다.

## 인증 방법

Microsoft SQL Server 데이터 소스는 다음 인증 방법을 지원합니다.

| 방법 | 적합한 용도 | Grafana Cloud | 자체 관리 | 경보 지원 |
| -------------------------------------------- | ---------------------------------------- | ------------- | ------------ | ----------------- |
| SQL Server Authentication | 모든 배포 | 예 | 예 | 예 |
| Windows Authentication(Integrated Security) | Windows SSO를 사용하는 온프레미스 | 아니요 | 예 | 예 |
| Windows AD(Kerberos) | 엔터프라이즈 Active Directory 환경 | 아니요 | 예 | 예 |
| Azure Entra ID(App Registration) | 서비스 주체를 사용하는 Azure SQL | 예 | 예 | 예 |
| Azure Entra ID(Managed Identity) | Azure에서 호스팅되는 Grafana | 아니요 | 예 | 예 |
| Azure Entra ID(Current User) | Azure SQL의 사용자 수준 접근 제어 | 예 | 예 | 아니요 |

!!! note

    Azure Entra ID(Current User) 인증은 경보, 보고, 기록된 쿼리를 지원하지 않습니다. 이러한 기능은 사용자 세션 없이 백엔드에서 실행되기 때문입니다.

설정에 대한 자세한 내용은 [Microsoft SQL Server 데이터 소스 설정하기](configure/index.md)를 참고하세요.

## 시작하기

다음 문서는 Microsoft SQL Server 데이터 소스를 설정하고 사용하는 데 도움이 됩니다.

- [데이터 소스 설정하기](configure/index.md)
- [쿼리 편집기](query-editor/index.md)
- [템플릿 변수](template-variables/index.md)
- [어노테이션](annotations/index.md)
- [경보](alerting/index.md)
- [문제 해결](troubleshooting/index.md)

## 플러그인 업데이트

Grafana 13.2부터 Microsoft SQL Server 데이터 소스는 독립형 플러그인이며, Grafana OSS와 Grafana Enterprise 모두에 미리 설치되어 있습니다. 이를 통해 Grafana 릴리스와 독립적으로 더 자주 업데이트할 수 있습니다. Grafana는 서버를 다시 시작할 때마다 플러그인 카탈로그를 자동으로 확인하고 최신 버전을 설치합니다.

이 동작을 조정하려면 다음과 같이 합니다.

- **자동 업데이트 끄기:** [설정 파일](../../setup-grafana/configure-grafana/index.md)에서 `preinstall_auto_update`를 `false`로 설정합니다.
- **수동으로 업데이트하기:** Grafana를 재시작하지 않고 언제든지 **Administration > Plugins** 페이지에서 업데이트합니다.

독립형 플러그인에는 Grafana 12.3.0 이상이 필요합니다. Grafana 13.1 이하에 번들로 포함된 Microsoft SQL Server 데이터 소스는 이전과 같이 계속 작동합니다. 이러한 버전은 이 변경의 영향을 받지 않습니다.

Grafana 12.3.x부터 13.1.x까지를 실행하는 사용자는 Grafana 13.2로 업그레이드하기 전에 최신 기능을 원하면 플러그인 카탈로그에서 독립형 플러그인을 설치할 수 있습니다. Grafana 12.3.x부터 13.1.x까지에서 독립형 플러그인을 사용하려면 [설정 파일](../../setup-grafana/configure-grafana/index.md)에 다음을 추가합니다.

```ini
[plugin.mssql]
as_external = true

[plugins]
; Install the latest version on startup:
preinstall_sync = mssql
; Or install a specific version:
; preinstall_sync = mssql@<version>
```

## 추가 기능

데이터 소스를 설정한 후 다음을 수행할 수 있습니다.

- [Explore](../../visualizations/explore/index.md)를 사용하여 대시보드를 만들지 않고 데이터를 쿼리합니다.
- 시계열, 테이블, 게이지를 포함한 [시각화](../../visualizations/panels-visualizations/visualizations/index.md)를 만듭니다
- [변환](../../visualizations/panels-visualizations/query-transform-data/transform-data/index.md)을 추가하여 쿼리 결과를 조작합니다.
- [쿼리 캐싱](../../administration/data-source-management/index.md#query-and-resource-caching)으로 성능을 최적화합니다(Grafana Enterprise 및 Cloud)

## Grafana CLI로 쿼리하기

Grafana CLI인 `gcx`를 사용하여 명령줄과 AI 코딩 에이전트에서 이 데이터 소스를 쿼리할 수 있습니다. `gcx`는 사용자와 에이전트에게 Grafana 데이터 소스에 대한 구조화된 터미널 기반 접근을 제공하며, 이는 자동화와 에이전트 주도 조사에 유용합니다.

`gcx`는 Grafana Cloud와 Grafana OSS 또는 Enterprise v12 이상을 지원합니다. 쿼리하기 전에 `gcx`를 설치하고 인증하세요. 설치, 설정, 전체 명령 레퍼런스는 [`gcx` CLI 문서](https://grafana.com/docs/grafana/latest/ai-tools/grafana-cli/gcx/)를 참고하세요.

예를 들어 Microsoft SQL Server 데이터 소스를 탐색하고 쿼리하려면 `gcx datasources mssql` 명령을 사용합니다.

```sh
# List tables and views, or filter to a single schema
gcx datasources mssql list-tables -d <DATASOURCE_UID>
gcx datasources mssql list-tables -d <DATASOURCE_UID> --schema dbo

# Show the columns of a table
gcx datasources mssql describe-table dbo.WORLD_DATA -d <DATASOURCE_UID>

# Run a SQL query (server-side macros like $__timeFilter are supported)
gcx datasources mssql query -d <DATASOURCE_UID> 'SELECT * FROM events WHERE $__timeFilter(created_at)' --since 1h
```

_`<DATASOURCE_UID>`_ 부분을 Microsoft SQL Server 데이터 소스의 UID로 바꾸세요. `gcx` 컨텍스트에 `datasources.mssql`이 설정되어 있으면 `-d` 플래그를 생략할 수 있습니다. `query` 명령은 `$__timeFilter`와 `$__timeGroup` 같은 Grafana 서버 측 매크로를 지원합니다. T-SQL에는 `LIMIT`가 없으므로 `TOP (n)` 절을 삽입하여 결과 수를 제한하며, `--limit 0`으로 이를 비활성화할 수 있습니다. `list-tables`와 `describe-table` 명령은 데이터 소스에 설정된 데이터베이스의 `INFORMATION_SCHEMA`를 읽습니다.

## 관련 데이터 소스

- [PostgreSQL](../postgres/index.md)
- [MySQL](../mysql/index.md)
