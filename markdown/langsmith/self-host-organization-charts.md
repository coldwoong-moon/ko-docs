<!-- 원문: https://docs.langchain.com/langsmith/self-host-organization-charts | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 조직 전체의 트레이스 수 보기

!!! note

    이 기능은 Helm 차트 버전 0.9.5 이상에서 사용할 수 있습니다.

LangSmith는 온라인 라이선스를 사용하는 셀프 호스팅 설치에서 조직 사용량 차트를 자동으로 생성하고 동기화합니다. 이 차트는 `beacon.langchain.com`에서 데이터를 읽으므로 오프라인(에어갭) 라이선스를 사용하는 설치에는 표시되지 않습니다. 자세한 내용은 [청구 텔레메트리](https://docs.langchain.com/langsmith/self-host-egress#billing-telemetry)를 참고하세요. 설치에 기록된 사용량을 보려면 [세분화된 사용량](https://docs.langchain.com/langsmith/granular-usage)이나 [PostgreSQL 지원 쿼리](#method-2-use-postgresql-support-queries)를 사용하세요.

이 차트는 **Settings** > **Organization** > **Usage Dashboard** > **Monthly Usage**에서 볼 수 있습니다.

* Usage by Workspace: 워크스페이스별로 트레이스(루트 실행) 수를 셉니다
* Organization Usage: 조직의 모든 트레이스(루트 실행) 수를 셉니다

차트는 새 워크스페이스를 포함하도록 5분마다 새로 고쳐집니다. 차트는 편집할 수 없습니다.

## 프로그래밍 방식으로 트레이스 수 가져오기

다음 두 가지 방법을 사용해 프로그래밍 방식으로 트레이스 수를 가져올 수 있습니다.

### 방법 1: LangSmith REST API 사용하기

셀프 호스팅 설치에서 온라인 키를 사용하면 [LangSmith REST API](https://docs.langchain.com/langsmith/smith-api/orgs/get-org-usage)로 조직 사용량 데이터를 가져올 수 있습니다.

```bash
curl -X GET "https://your-langsmith-instance.com/api/v1/orgs/current/billing/usage" \
  -H "Accept: application/json" \
  -H "X-API-Key: your-api-key" \
  -G \
  -d "starting_on=2025-09-01T00:00:00Z" \
  -d "ending_before=2025-10-01T00:00:00Z" \
  -d "on_current_plan=true"
```

### 방법 2: PostgreSQL 지원 쿼리 사용하기 {#method-2-use-postgresql-support-queries}

오프라인 키를 사용하는 설치이거나 더 자세한 내보내기 기능이 필요하면 PostgreSQL 데이터베이스에 직접 지원 쿼리를 실행할 수 있습니다. 사용할 수 있는 모든 스크립트는 [지원 쿼리 저장소](https://github.com/langchain-ai/helm/tree/main/charts/langsmith/scripts/support_queries/postgres)에 있습니다.

```bash
sh run_support_query_pg.sh "postgres://postgres:postgres@localhost:5432/postgres" \
  --input support_queries/postgres/pg_get_historic_trace_counts_daily.sql \
  --output trace_counts.csv
```

지원 쿼리 실행에 대한 자세한 정보는 [PostgreSQL에 지원 쿼리 실행하기](https://docs.langchain.com/langsmith/script-running-pg-support-queries) 가이드를 참고하세요.
