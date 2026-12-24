<!-- 원문: https://docs.langchain.com/langsmith/self-host-instance-health | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 내장 관측 가능성

인스턴스 관리자가 사용할 수 있는 내장 Instance 설정 페이지에서 셀프 호스팅 LangSmith 설치를 모니터링합니다.

**Settings** > **Infrastructure** > **Instance** 아래의 내장 **Instance** 페이지는 셀프 호스팅 LangSmith 설치의 상태, 즉 [SmithDB](https://docs.langchain.com/langsmith/self-host-smithdb), 트레이스 수집과 읽기, ClickHouse, Redis, Postgres를 차트로 보여 줍니다. 외부 모니터링 스택 없이 설치를 확인하거나 LangChain 지원팀에 보낼 지원 번들을 내려받는 데 사용하세요.

데이터는 설치 안에 머물며 LangChain으로 전송되지 않습니다. 장기적인 모니터링과 알림에는 [관측 가능성 대시보드](self-host-observability-dashboards.md)와 함께 자체 스택을 사용하세요.

!!! note

    **Instance** 페이지에는 Helm 차트 버전 0.18.0(애플리케이션 버전 `0.18.2026112100`) 이상이 필요합니다.

## 페이지 접근하기

다음 두 조건이 모두 참일 때 페이지를 열 수 있습니다.

- Helm 값의 `config.superAdmins`에 자신의 이메일이 있습니다. 차트는 이 목록을 `INSTANCE_ADMIN_EMAILS`로 LangSmith에 전달합니다. 대소문자를 구분하지 않고 비교합니다.

    ```yaml
    config:
      superAdmins:
        - admin@example.com
    ```

- 로그인한 조직에서 `organization:installation-operations:manage` 권한이 있습니다. [조직 관리자](rbac.md#organization-admin)와 [조직 운영자](rbac.md#organization-operator)에 이 권한이 포함되며, [사용자 지정 역할](rbac.md#custom-roles)로도 부여할 수 있습니다.

페이지는 자신의 조직뿐 아니라 설치 전체를 보여 줍니다. 모든 인스턴스 관리자가 같은 데이터를 봅니다.

## 페이지에 표시되는 내용

**Services**로 차트를 필터링하고 시간 범위를 선택하세요. 예를 들어 지난 한 시간의 수집 요청률을 오류 및 지연 시간과 비교할 수 있습니다.

![지난 한 시간의 SmithDB 파드 상태와 수집 차트를 보여 주는 Instance 페이지](../../langsmith/img/self-host-instance-ingestion.png.webp)

차트는 서비스별로 묶여 있습니다. 설치에서 해당 서비스를 실행하고 LangSmith가 선택한 시간 범위에 그 데이터를 수집했을 때만 섹션이 나타납니다.

| 섹션 | 표시되는 내용 |
| --- | --- |
| **SmithDB** | 통합 SmithDB 파드의 요청과 메모리. 이 파드가 실행하는 역할의 차트는 Ingestion, Query, Compaction 섹션에 있습니다. |
| **Ingestion** | LangSmith API로 들어오는 수집 요청의 비율과 지연 시간. 수집 큐에서 대기 중인 태스크와 SmithDB 수집 배치 및 플러시도 표시됩니다. |
| **Query** | LangSmith API를 통한 트레이스 읽기의 비율과 지연 시간. SmithDB 쿼리 요청, 승인 큐, 쿼리 메모리도 표시됩니다. |
| **Compaction** | 컴팩션 큐 길이와 경과 시간, 작업 실패와 지연 시간, 워커 용량, 레벨별 저장 세그먼트. |
| **Coordination** | 다른 SmithDB 서비스를 조율하는 SmithDB 클러스터 관리자의 요청, 오류, 지연 시간, 메모리. |
| **Migration** | [ClickHouse에서 SmithDB로의 마이그레이션](self-host-smithdb-migrate.md)의 진행 상황, 처리량, 실패. 마이그레이션 파드가 실행되는 동안 표시됩니다. |
| **ClickHouse** | LangSmith가 아직 ClickHouse를 얼마나 자주 읽는지, 그리고 ClickHouse를 꺼도 되는지 여부. [ClickHouse 읽기 확인하기](#check-clickhouse-reads)를 참고하세요. |
| **Data stores** | Redis 명령, 연결, 거부된 연결, 메모리, 제거(eviction), CPU. Postgres 추정 크기와 `max_connections` 대비 연결 비율. |

헤더에는 각 SmithDB 구성 요소의 파드가 몇 개나 실행 중인지도 표시됩니다. 차트의 기반이 되는 SmithDB 지표는 [필수 SmithDB 지표](https://docs.langchain.com/langsmith/self-host-smithdb-metrics)를 참고하세요.

LangSmith API 차트는 두 스토리지 백엔드 모두에서 동작하므로, [SmithDB로 마이그레이션](self-host-smithdb-migrate.md)하기 전과 후의 수집 및 읽기 지연 시간을 비교할 수 있습니다.

페이지는 최근 7일의 기록을 보관합니다.

## ClickHouse 읽기 확인하기 {#check-clickhouse-reads}

[SmithDB로 마이그레이션](self-host-smithdb-migrate.md)한 뒤 **ClickHouse** 섹션은 언제 ClickHouse를 꺼도 되는지 보여 줍니다. ClickHouse 쿼리 로그에서 LangSmith의 ClickHouse 사용자가 실행하는 쿼리를 셉니다. 섹션 헤더의 상태 배지는 설치의 현재 상태를 알려 줍니다.

| 상태 | 의미 |
| --- | --- |
| **ClickHouse queries still on** | LangSmith가 아직 ClickHouse를 쿼리합니다. 먼저 **Deprecated API Usage** 설정 페이지에 나열된 호출자를 [SmithDB 기반 API](https://docs.langchain.com/langsmith/smithdb-sdk-migration)로 마이그레이션하세요. |
| **Last read** | 지난 7일 안에 ClickHouse를 읽었습니다. |
| **Safe to turn off after** | 읽기가 없지만 아직 7일이 지나지 않았습니다. |
| **Safe to turn off** | 7일 동안 읽기가 없습니다. |
| **Turned off** | ClickHouse 쿼리와 수집이 꺼져 있습니다. |
| **Unknown** | LangSmith가 ClickHouse를 확인할 수 없었습니다. |

배지에 **Query logging off**, **Can't read query log**, **Query log empty**, **Some replicas missing** 중 하나가 표시되면 LangSmith가 읽기를 셀 수 없으며 7일 대기가 다시 시작됩니다. 페이지의 배너에 해결 방법이 표시됩니다.
