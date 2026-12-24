<!-- 원문: https://docs.langchain.com/langsmith/script-delete-a-workspace | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 워크스페이스 삭제하기

!!! note

    워크스페이스 삭제는 **LangSmith Self-Hosted v0.10에서 기본으로** 지원됩니다. [워크스페이스 삭제 방법](set-up-hierarchy.md#delete-a-workspace)을 확인하세요.

    v0.10 이전의 Self-Hosted 버전에서는 아래 가이드를 따르세요.

LangSmith UI는 현재 조직에서 개별 워크스페이스를 삭제하는 기능을 지원하지 않습니다. 하지만 ClickHouse의 모든 구체화된 뷰(runs\_history 뷰 제외)와 runs 및 feedbacks 테이블에서 모든 트레이스를 직접 제거한 다음 Postgres tenants 테이블에서 워크스페이스를 제거하면 삭제할 수 있습니다.

이 명령은 워크스페이스 ID를 인수로 사용합니다.

### 사전 준비 사항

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

4. Clickhouse 데이터베이스 자격 증명

    * 호스트
    * 포트
    * 사용자 이름

        * 번들 버전을 사용하는 경우 `default`입니다.

    * 비밀번호

        * 번들 버전을 사용하는 경우 `password`입니다.

    * 데이터베이스 이름

        * 번들 버전을 사용하는 경우 `default`입니다.

5. 마이그레이션 스크립트를 실행할 머신에서 PostgreSQL 데이터베이스로의 연결

    * 번들 버전을 사용하는 경우 postgresql 서비스를 로컬 머신으로 포트 포워딩해야 할 수 있습니다.
    * `kubectl port-forward svc/langsmith-postgres 5432:5432`를 실행해 postgresql 서비스를 로컬 머신으로 포트 포워딩하세요.

6. 마이그레이션 스크립트를 실행할 머신에서 Clickhouse 데이터베이스로의 연결

    * 번들 버전을 사용하는 경우 clickhouse 서비스를 로컬 머신으로 포트 포워딩해야 할 수 있습니다.

        * `kubectl port-forward svc/langsmith-clickhouse 8123:8123`을 실행해 clickhouse 서비스를 로컬 머신으로 포트 포워딩하세요.

    * Clickhouse Cloud를 사용하는 경우 --ssl 플래그를 지정하고 포트 `8443`을 사용해야 합니다.

7. 워크스페이스를 삭제하는 스크립트

    * [워크스페이스 스크립트](https://github.com/langchain-ai/helm/blob/main/charts/langsmith/scripts/delete_workspace.sh)를 내려받으세요.

### 단일 워크스페이스 삭제 스크립트 실행하기

다음 명령을 실행해 워크스페이스 제거 스크립트를 실행하세요.

```bash
sh delete_workspace.sh <postgres_url> <clickhouse_url> --workspace_id <workspace_id>
```

예를 들어 포트 포워딩과 함께 번들 버전을 사용하는 경우 명령은 다음과 같습니다.

```bash
sh delete_workspace.sh "postgres://postgres:postgres@localhost:5432/postgres" "clickhouse://default:password@localhost:8123/default" --workspace_id 4ec70ec7-0808-416a-b836-7100aeec934b
```

이제 LangSmith UI를 방문하면 워크스페이스가 삭제된 것을 볼 수 있습니다.
