<!-- 원문: https://docs.langchain.com/langsmith/script-running-pg-support-queries | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# PostgreSQL에 지원 쿼리 실행하기

이 Helm 저장소에는 LangSmith UI가 현재 직접 지원하지 않는 출력을 만드는 쿼리가 들어 있습니다(예: 단일 쿼리로 여러 조직의 트레이스 수 가져오기).

이 명령은 이름과 비밀번호가 포함된 PostgreSQL 연결 문자열(시크릿 관리자 호출로 전달할 수 있음)을 받아 입력 파일의 쿼리를 실행합니다. 다음 예제에서는 `support_queries/postgres` 디렉터리의 `pg_get_historic_trace_counts_daily.sql` 입력 파일을 사용합니다.

## 사전 준비 사항

다음 도구와 항목이 준비되어 있는지 확인하세요.

1. kubectl

    * [https://kubernetes.io/docs/tasks/tools/](https://kubernetes.io/docs/tasks/tools/)

2. PostgreSQL 클라이언트

    * [https://www.postgresql.org/download/](https://www.postgresql.org/download/)

3. PostgreSQL 데이터베이스 연결:

    * 호스트
    * 포트
    * 사용자 이름

        * 번들 버전을 사용하는 경우 `postgres`입니다.

    * 비밀번호

        * 번들 버전을 사용하는 경우 `postgres`입니다.

    * 데이터베이스 이름

        * 번들 버전을 사용하는 경우 `postgres`입니다.

4. 마이그레이션 스크립트를 실행할 머신에서 PostgreSQL 데이터베이스로의 연결

    * 번들 버전을 사용하는 경우 postgresql 서비스를 로컬 머신으로 포트 포워딩해야 할 수 있습니다.
    * `kubectl port-forward svc/langsmith-postgres 5432:5432`를 실행해 postgresql 서비스를 로컬 머신으로 포트 포워딩하세요.

5. 지원 쿼리를 실행하는 스크립트

    * [PostgreSQL 지원 쿼리 스크립트](https://github.com/langchain-ai/helm/blob/main/charts/langsmith/scripts/run_support_query_pg.sh)를 내려받으세요.

## 쿼리 스크립트 실행하기

다음 명령을 실행해 원하는 쿼리를 실행하세요.

```bash
sh run_support_query_pg.sh <postgres_url> --input path/to/query.sql
```

예를 들어 포트 포워딩과 함께 번들 버전을 사용하는 경우 명령은 다음과 비슷할 수 있습니다.

```bash
sh run_support_query_pg.sh "postgres://postgres:postgres@localhost:5432/postgres" --input support_queries/postgres/pg_get_historic_trace_counts_daily.sql
```

이 명령은 워크스페이스 ID와 조직 ID별 일일 트레이스 수를 출력합니다. 이를 파일로 추출하려면 `--output path/to/file.csv` 플래그를 추가하세요.

## 사용량 데이터 내보내기

UI와 API 내보내기는 모든 워크스페이스와 조직을 포함하며, 다음 항목의 사용량을 제공합니다.

- LangSmith 트레이스
- LangSmith Deployments
- Fleet(Agent Builder)
- 사용량 스냅샷(일일 엔터티 수)
- 샌드박스
- LangSmith Engine
- LangSmith LLM Gateway

!!! note

    UI와 API 내보내기에는 다음 두 가지가 모두 필요합니다.

    - `organization:installation-usage:manage` 권한. 0.18.0 이전 버전의 Helm 차트에서는 `organization:manage` 권한.
    - 호출자의 이메일이 `USAGE_EXPORT_ADMIN_EMAILS`에 있거나 `ORG_ADMINS_INSTALLATION_USAGE_EXPORT_ENABLED`가 `true`로 설정되어 있어야 합니다.

    ```env
    USAGE_EXPORT_ADMIN_EMAILS='["admin@example.com", "admin2@example.com"]'
    ORG_ADMINS_INSTALLATION_USAGE_EXPORT_ENABLED=true
    ```

### UI에서 내보내기(권장)

1. **Settings** > **Organization** > **Usage Export**로 이동합니다.
2. **Export usage data**를 클릭합니다.
3. 모든 사용량 데이터가 담긴 ZIP 파일이 다운로드됩니다.

### API로 내보내기

프로그래밍 방식으로 사용량 데이터를 내보내려면 내보내기 API 엔드포인트를 직접 호출할 수 있습니다.

```bash
curl -OJ \
  -H "X-API-Key: <your_api_key>" \
  https://<langsmith_url>/api/v1/orgs/current/usage/backfill-export
```

### SQL 스크립트로 내보내기

PostgreSQL 데이터베이스에 SQL 스크립트를 직접 실행해 트레이스, 노드, Fleet, 사용량 스냅샷 데이터를 내보낼 수도 있습니다. 이 방법에는 데이터베이스 접근 자격 증명이 필요합니다. 애플리케이션 수준의 권한은 적용되지 않습니다.

트레이스 사용량을 내보내려면 다음과 같이 하세요(Helm 차트 버전 0.11.4 이상 필요).

```bash
sh run_support_query_pg.sh <postgres_url> \
  --input support_queries/postgres/pg_usage_traces_full_export.sql \
  --output ls_export.csv
```

노드 사용량을 내보내려면 다음과 같이 하세요(Helm 차트 버전 0.11.4 이상 필요).

```bash
sh run_support_query_pg.sh <postgres_url> \
  --input support_queries/postgres/pg_usage_nodes_full_export.sql \
  --output lgp_export.csv
```

Fleet 실행 수를 내보내려면 다음과 같이 하세요(Helm 차트 버전 0.13.25 이상 필요).

```bash
sh run_support_query_pg.sh <postgres_url> \
  --input support_queries/postgres/pg_usage_agent_builder_full_export.sql \
  --output ab_export.csv
```

사용량 스냅샷(워크스페이스, 프로젝트, 데이터셋, 프롬프트, 활성 사용자 같은 일일 엔터티 수)을 내보내려면 다음과 같이 하세요.

```bash
sh run_support_query_pg.sh <postgres_url> \
  --input support_queries/postgres/pg_usage_snapshots_full_export.sql \
  --output usage_snapshots_export.csv
```
