<!-- 원문: https://arize.com/docs/phoenix/self-hosting/architecture | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 아키텍처

Phoenix는 LLM 애플리케이션에서 트레이스를 수집하고 분석하는 컨테이너화된 애플리케이션입니다. 자신의 네트워크에서 Phoenix 서버 하나를 실행합니다. 이 서버는 웹 UI와 네 가지 API를 제공하고 데이터를 SQL 데이터베이스에 저장합니다. 클라이언트 종류마다 고유한 API를 사용합니다.

[다이어그램: 셀프 호스팅 Phoenix 서버에서 요청이 흐르는 방식](https://storage.googleapis.com/arize-phoenix-assets/assets/images/docs-diagrams/server-architecture.html?theme=light&layout=wide&v=5138677abe944e55)

다이어그램의 각 부분에 마우스를 올리거나 초점을 맞추면 그 역할을 볼 수 있습니다.

- **인증**: [인증](features/authentication.md)을 켜면 요청마다 API 키나 사용자 세션이 필요합니다. 사용자는 비밀번호로, Google, Okta, Microsoft Entra ID 같은 OpenID Connect ID 공급자로, 또는 LDAP로 로그인합니다.
- **OTLP**: 계측된 에이전트는 포트 6006의 `/v1/traces`에 HTTP로, 또는 포트 4317에 gRPC로 스팬을 내보냅니다. Phoenix는 들어오는 스팬을 큐에 보관했다가 배치로 데이터베이스에 씁니다.
- **REST API**: Python 및 TypeScript 클라이언트와 `px` CLI는 `/v1`의 REST API를 호출해 데이터셋, 실험, 프롬프트, 주석을 관리합니다.
- **MCP**: Claude Code, Cursor, Codex 같은 코딩 에이전트는 `/mcp`의 [MCP 서버](../integrations/mcp.md)에 연결합니다. MCP 서버는 기본적으로 켜져 있습니다.
- **GraphQL**: Phoenix는 포트 6006에서 UI를 제공합니다. UI는 `/graphql`의 GraphQL로 데이터를 읽고 씁니다.
- **서비스**: API 뒤에서는 스팬 수집, 핵심 서비스, 에이전트, 평가자가 작업을 수행합니다. 모든 API가 모든 서비스를 사용할 수 있습니다.
- **샌드박스**: [샌드박스](../settings/sandboxes.md)는 에이전트와 코드 평가자를 위해 코드를 실행합니다. 로컬 샌드박스는 배포 안에서 실행됩니다. 호스팅 샌드박스는 네트워크 외부의 제공자에게 코드를 보냅니다.
- **LLM 클라이언트**: 플레이그라운드, 에이전트, LLM 평가자는 설정한 AI 제공자를 호출합니다. Phoenix에는 이 제공자에 대한 아웃바운드 네트워크 접근이 필요합니다.
- **데이터베이스**: 모든 읽기와 쓰기는 SQLAlchemy를 거쳐 SQLite 또는 PostgreSQL로 갑니다. [저장소](#storage)를 참고하세요.

## 저장소

Phoenix는 두 가지 데이터베이스 백엔드를 지원합니다. 배포 요구 사항에 따라 선택하세요.

| 백엔드 | 적합한 용도 | 설정 |
|:--------|:---------|:--------------|
| **SQLite** | 로컬 개발, 단일 사용자 배포 | 기본값, 설정 불필요 |
| **PostgreSQL** | 프로덕션, 다중 사용자, 고가용성 | [PHOENIX_SQL_DATABASE_URL](configuration.md#environment-variables) 설정 |

!!! info

    SQLite나 PostgreSQL의 설계 범위를 넘어서는 대용량 수집, 대규모에서의 1초 미만 쿼리, OLAP 워크로드의 경우, [Arize AX](https://arize.com/docs/ax/release-notes/history/2025/06-2025?utm_source=phoenix-docs&utm_medium=web&utm_campaign=px-to-ax&utm_content=architecture#arize-database-adb)는 Arize의 독자적인 OLAP 데이터베이스인 [adb](https://arize.com/blog/introducing-adb-arizes-proprietary-olap-database/)에서 실행됩니다.

### SQLite

기본 저장소 옵션입니다. Phoenix는 데이터를 `~/.phoenix/` 또는 [PHOENIX_WORKING_DIR](configuration.md#environment-variables)로 지정한 디렉터리에 저장합니다. 시작하기 간단하며, 데이터를 유지하려면 볼륨을 마운트하기만 하면 됩니다.

### PostgreSQL

프로덕션에 권장됩니다. 더 나은 성능과 동시 접근을 제공하며, 백업과 복제에 표준 데이터베이스 도구를 사용할 수 있습니다.

지원되는 최소 PostgreSQL 버전은 **14**입니다. 이전 버전은 [수명 종료](https://www.postgresql.org/support/versioning/)에 도달해 더 이상 보안 수정을 받지 않으며, Phoenix는 이 버전들에서 테스트되지 않습니다.

!!! info

    PostgreSQL 설정 예제는 [Docker 배포 안내](deployment-options/docker.md#postgresql)를 참고하세요.

## 테넌시

하나의 Phoenix 인스턴스는 **하나의 테넌트**를 나타냅니다. 프로젝트, 트레이스, 데이터셋, 실험 등 인스턴스 안의 모든 데이터는 [역할 기반 접근 제어](../settings/access-control-rbac.md)에 따라 사용자가 접근할 수 있습니다.

이 단일 테넌트 모델은 데이터 격리 경계를 명확히 하면서 배포를 단순하게 유지합니다. 여러 팀이 있는 시나리오에서는 Phoenix 인스턴스를 여러 개 배포하세요.

!!! info

    여러 팀이 같은 시스템에 의존하면서 격리가 필요하다면, [Arize AX](https://arize.com/docs/ax/security-and-settings/sso-and-rbac?utm_source=phoenix-docs&utm_medium=web&utm_campaign=px-to-ax&utm_content=architecture)가 조직과 스페이스를 통한 멀티테넌시를 제공합니다.

## 확장

Phoenix는 여러 인스턴스를 배포해 수평으로 확장합니다. 이로써 **성능 확장**(여러 인스턴스가 하나의 데이터베이스에 대한 부하를 나눔)과 **조직 확장**(팀이나 환경마다 별도의 인스턴스)이 모두 가능합니다.

### 성능 확장

로드 밸런서 뒤에 여러 Phoenix 인스턴스를 배포하고 모두 같은 데이터베이스에 연결합니다.

```mermaid
flowchart LR
    LB[Load Balancer] --> P1[Phoenix]
    LB --> P2[Phoenix]
    LB --> P3[Phoenix]
    P1 --> DB[(PostgreSQL)]
    P2 --> DB
    P3 --> DB
```

### 환경 격리

완전한 데이터 격리를 위해 독립된 데이터베이스를 가진 별도의 인스턴스를 배포합니다.

```mermaid
flowchart LR
    P1[Phoenix Prod] --> DB1[(PostgreSQL)]
    P2[Phoenix Staging] --> DB2[(PostgreSQL)]
    P3[Phoenix Dev] --> DB3[(PostgreSQL)]
```

### 스키마 격리

PostgreSQL 스키마를 사용해 데이터를 격리하면서 하나의 데이터베이스를 공유합니다.

```mermaid
flowchart LR
    P1["Phoenix Team A (schema_a)"] --> DB[(PostgreSQL)]
    P2["Phoenix Team B (schema_b)"] --> DB
```

[PHOENIX_SQL_DATABASE_SCHEMA](configuration.md#environment-variables)로 설정합니다. 자세한 내용은 [PostgreSQL 스키마](https://www.postgresql.org/docs/current/ddl-schemas.html)를 참고하세요.

## 배포 시나리오

Phoenix는 가벼우므로 다양한 배포 패턴을 지원합니다.

| 시나리오 | 설명 | 사용 사례 |
|:---------|:------------|:---------|
| **환경별** | prod, staging, dev마다 별도의 인스턴스 | 프로덕션 데이터를 개발과 격리 |
| **개발자별** | 각 개발자가 자신의 로컬 인스턴스를 실행 | 공유 환경에 영향을 주지 않는 빠른 반복 |
| **애플리케이션 사이드카** | 같은 파드에서 앱과 나란히 Phoenix를 배포 | 단순해진 네트워킹과 수명 주기 관리 |
| **중앙 집중형** | 팀 전체를 위한 단일 인스턴스 | 모든 애플리케이션에 대한 통합 보기 |

## 향후 계획: 리소스 태그

단일 테넌트 안에서 세밀한 접근 제어를 하기 위한 리소스 태그가 계획되어 있습니다. 리소스 태그는 권한의 범위를 특정 프로젝트, 데이터셋, 실험으로 한정합니다.

!!! info

    그룹 기반 멀티테넌시에 대한 소식은 [GitHub 이슈 #10504](https://github.com/Arize-ai/phoenix/issues/10504)를 팔로우하세요.
