<!-- 원문: https://grafana.com/docs/grafana/latest/datasources/postgres/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# PostgreSQL 데이터 소스

모든 PostgreSQL 호환 데이터베이스의 데이터를 쿼리하고 시각화합니다. 시각적 쿼리 빌더나 원시 SQL로 대시보드를 만들고, 실시간으로 테이블을 탐색하고, 어노테이션을 겹쳐 표시하고, 같은 연결에서 경보를 만들 수 있습니다. 이 데이터 소스는 자체 관리형 PostgreSQL과 Amazon RDS, Amazon Aurora, Azure Database for PostgreSQL, Google Cloud SQL 같은 관리형 서비스에서 작동합니다.

Grafana에는 PostgreSQL 데이터 소스가 기본으로 포함되어 있습니다. Grafana OSS와 Enterprise에 미리 설치되어 있으므로 추가하기 위해 플러그인을 설치할 필요가 없습니다. 이 데이터 소스는 Grafana 릴리스와 독립적으로 업데이트할 수 있는 독립 실행형 플러그인으로 패키징되어 있습니다.

## 지원되는 데이터베이스 {#supported-databases}

이 데이터 소스는 다음 PostgreSQL 호환 데이터베이스를 지원합니다.

- PostgreSQL 9.0 이상
- Amazon RDS for PostgreSQL
- Amazon Aurora PostgreSQL
- Azure Database for PostgreSQL
- Google Cloud SQL for PostgreSQL

최적의 호환성을 위해 Grafana는 데이터베이스의 사용 가능한 최신 버전을 사용할 것을 권장합니다.

## 주요 기능

PostgreSQL 데이터 소스는 다음을 지원합니다.

- **시계열 쿼리:** 내장 시간 그룹화 매크로를 사용하여 시간에 따른 메트릭을 시각화합니다.
- **테이블 쿼리:** 모든 유효한 SQL 쿼리의 결과를 테이블 형식으로 표시합니다.
- **EXPLAIN 쿼리:** 쿼리 편집기에서 직접 쿼리 실행 계획을 검사합니다.
- **템플릿 변수:** 내장 변수 쿼리 편집기를 사용하여 변수 기반 쿼리로 동적 대시보드를 만듭니다.
- **어노테이션:** PostgreSQL의 이벤트를 대시보드 패널에 겹쳐 표시합니다.
- **경보:** PostgreSQL 쿼리 결과를 기반으로 경보를 만듭니다(시계열 형식만).
- **매크로:** 시간 필터링과 그룹화를 위한 내장 매크로로 쿼리를 단순하게 만듭니다.

## 지원되는 PostgreSQL 데이터 유형

PostgreSQL 플러그인은 데이터베이스 연결에 [PGX 드라이버](https://github.com/jackc/pgx)를 사용합니다. 다음 PostgreSQL 데이터 유형이 지원됩니다.

- **숫자 유형:** `int2`, `int4`, `int8`, `float4`, `float8`, `numeric`
- **문자열 유형:** `text`, `varchar`, `char`, `bpchar`
- **날짜/시간 유형:** `timestamp`, `timestamptz`, `date`, `time`, `timetz`, `interval`
- **불리언:** `bool`
- **JSON 유형:** `json`, `jsonb`
- **열거 유형:** 사용자 지정 `enum` 유형은 문자열 값으로 반환됩니다.
- **기타 유형:** 명시적으로 매핑되지 않은 유형(배열, 복합 유형, 사용자 지정 도메인 등)은 문자열 값으로 반환됩니다.

## 시작하기

다음 문서는 PostgreSQL 데이터 소스를 시작하는 데 도움이 됩니다.

- [PostgreSQL 데이터 소스 설정하기](configure/index.md) - 인증을 설정하고 PostgreSQL에 연결합니다.
- [PostgreSQL 쿼리 편집기](query-editor/index.md) - 시계열, 테이블, EXPLAIN 형식으로 쿼리를 만들고 편집합니다.
- [템플릿 변수](template-variables/index.md) - PostgreSQL 변수로 동적 대시보드를 만듭니다.
- [어노테이션](annotations/index.md) - PostgreSQL 이벤트를 대시보드 그래프에 겹쳐 표시합니다.
- [경보](alerting/index.md) - PostgreSQL 쿼리 결과를 기반으로 경보를 만듭니다.
- [문제 해결](troubleshooting/index.md) - 일반적인 설정 및 쿼리 오류를 해결합니다.

## 추가 기능

PostgreSQL 데이터 소스를 설정한 후 다음을 수행할 수 있습니다.

- [어노테이션](annotations/index.md)을 추가하여 PostgreSQL 이벤트를 그래프에 겹쳐 표시합니다.
- 시계열 쿼리를 기반으로 [경보](alerting/index.md) 규칙을 설정합니다.
- [Explore](../../visualizations/explore/index.md)를 사용하여 대시보드를 만들지 않고 PostgreSQL 데이터를 조사합니다.
- [변환](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/query-transform-data/transform-data/)을 추가하여 쿼리 결과를 처리합니다.

PostgreSQL 데이터 소스가 작동하는 모습을 보려면 Grafana Play의 데모 대시보드를 살펴보세요.

[Grafana Play: PostgreSQL 개요](https://play.grafana.org/d/dbg1erw7kech6oe/placeholder-dashboard)

## 플러그인 업데이트

Grafana v13.2부터 PostgreSQL 데이터 소스는 Grafana OSS와 Enterprise 모두에 미리 설치된 독립 실행형 플러그인입니다. 이를 통해 Grafana 릴리스와 독립적으로 더 자주 업데이트할 수 있습니다. Grafana는 서버를 다시 시작할 때마다 플러그인 카탈로그를 자동으로 확인하고 최신 버전을 설치합니다.

이 동작을 조정하려면 다음과 같이 합니다.

- **자동 업데이트 끄기:** [설정 파일](https://grafana.com/docs/grafana/latest/setup-grafana/configure-grafana/)에서 `preinstall_auto_update`를 `false`로 설정합니다.
- **수동으로 업데이트하기:** Grafana를 재시작하지 않고 언제든지 **Administration > Plugins** 페이지에서 업데이트합니다.

독립 실행형 플러그인에는 Grafana 12.3.0 이상이 필요합니다. Grafana 13.1 이하에 번들로 포함된 PostgreSQL 데이터 소스는 이전과 같이 계속 작동합니다. 이 버전들은 외부 플러그인화의 영향을 받지 않습니다.

Grafana 12.3.x부터 13.1.x까지를 실행하는 사용자는 Grafana 13.2로 업그레이드하기 전에 최신 기능을 원하면 플러그인 카탈로그에서 독립형 플러그인을 설치할 수 있습니다. Grafana 12.3.x부터 13.1.x까지에서 독립형 플러그인을 사용하려면 [설정 파일](https://grafana.com/docs/grafana/latest/setup-grafana/configure-grafana/)에 다음을 추가합니다.

```ini
[plugin.grafana-postgresql-datasource]
as_external = true

[plugins]
; Install the latest version on startup:
preinstall_sync = grafana-postgresql-datasource
; Or install a specific version:
; preinstall_sync = grafana-postgresql-datasource@<version>
```

## Grafana CLI로 쿼리하기

Grafana CLI인 `gcx`를 사용하여 명령줄과 AI 코딩 에이전트에서 이 데이터 소스를 쿼리할 수 있습니다. `gcx`는 사용자와 에이전트에게 Grafana 데이터 소스에 대한 구조화된 터미널 기반 접근을 제공하며, 이는 자동화와 에이전트 주도 조사에 유용합니다.

`gcx`는 Grafana Cloud와 Grafana OSS 또는 Enterprise v12 이상을 지원합니다. 쿼리하기 전에 `gcx`를 설치하고 인증하세요. 설치, 설정, 전체 명령 레퍼런스는 [`gcx` CLI 문서](https://grafana.com/docs/grafana/latest/ai-tools/grafana-cli/gcx/)를 참고하세요.

예를 들어 PostgreSQL 데이터 소스를 탐색하고 쿼리하려면 `gcx datasources postgres` 명령을 사용합니다.

```sh
# List tables and views, or filter to a single schema
gcx datasources postgres list-tables -d <DATASOURCE_UID>
gcx datasources postgres list-tables -d <DATASOURCE_UID> --schema public

# Show the columns of a table
gcx datasources postgres describe-table orders -d <DATASOURCE_UID>

# Run a SQL query (server-side macros like $__timeFilter are supported)
gcx datasources postgres query -d <DATASOURCE_UID> 'SELECT * FROM events WHERE $__timeFilter(created_at)' --since 1h
```

_`<DATASOURCE_UID>`_ 부분을 PostgreSQL 데이터 소스의 UID로 바꾸세요. `gcx` 컨텍스트에 `datasources.postgres`가 설정되어 있으면 `-d` 플래그를 생략할 수 있습니다. `query` 명령은 `$__timeFilter`, `$__timeGroup` 같은 Grafana 서버 측 매크로를 지원하고, `list-tables`와 `describe-table`은 스키마를 탐색하는 데 도움이 됩니다. 스키마와 테이블 이름은 정확히 일치해야 하며 대소문자를 구분합니다.

## 관련 데이터 소스

다음 데이터베이스는 PostgreSQL 와이어 프로토콜을 사용하며 이 데이터 소스에서 작동할 수 있습니다.

- [TimescaleDB](https://www.timescale.com/). `time_bucket`을 지원하려면 데이터 소스 설정에서 **TimescaleDB** 토글을 활성화합니다.
- [CockroachDB](https://www.cockroachlabs.com/)
- [Amazon Redshift](https://aws.amazon.com/redshift/). Grafana는 추가 기능이 있는 전용 [Amazon Redshift 데이터 소스](https://grafana.com/grafana/plugins/grafana-redshift-datasource/)도 제공합니다.
- [CrateDB](https://cratedb.com/)
- [YugabyteDB](https://www.yugabyte.com/)
