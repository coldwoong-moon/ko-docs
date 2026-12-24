<!-- 원문: https://docs.langchain.com/langsmith/script-delete-an-organization | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 조직 삭제하기

LangSmith API로 셀프 호스팅 LangSmith 인스턴스에서 조직과 모든 데이터를 삭제합니다.

셀프 호스팅 LangSmith에서 인스턴스 관리자는 LangSmith API로 조직과 모든 데이터를 삭제할 수 있습니다. 삭제는 백그라운드에서 실행되며 되돌릴 수 없습니다.

!!! note

    API로 조직을 삭제하려면 0.18 계열의 Helm 차트 버전 0.18.15 이상이 필요합니다. 0.19.0 릴리스 후보에는 아직 포함되어 있지 않습니다. 이전 버전에서는 [삭제 스크립트](#delete-an-organization-on-earlier-versions)를 사용하세요.

## 사전 준비 사항

- Helm 값의 `config.superAdmins`에 자신의 이메일이 있어야 합니다.

    ```yaml
    config:
      superAdmins:
        - admin@example.com
    ```

- 자신의 조직에서 [Organization Admin](rbac.md#organization-admin)이나 [Organization Operator](rbac.md#organization-operator)여야 합니다.
- 자신의 조직에서 만든 [개인 액세스 토큰(PAT)](create-account-api-key.md)이 있어야 합니다. 서비스 키는 허용되지 않습니다.

## 조직 ID 찾기

PAT로 인스턴스의 모든 조직을 나열합니다.

```bash
curl "https://<your-langsmith-host>/api/v1/orgs?include_all=true" \
  -H "x-api-key: <your-pat>"
```

응답의 각 조직에는 `id`와 `display_name`이 있습니다. 삭제는 되돌릴 수 없으므로 조직을 삭제하기 전에 표시 이름을 확인하세요.

## 조직 삭제하기

PAT로 `DELETE` 요청을 보냅니다.

```bash
curl -i -X DELETE "https://<your-langsmith-host>/api/v1/orgs/<organization_id>" \
  -H "x-api-key: <your-pat>"
```

응답은 다음 중 하나입니다.

- **`202 Accepted`**: 삭제가 시작되었거나 이미 진행 중입니다. `Location` 헤더에 상태 URL이 들어 있습니다.
- **`204 No Content`**: 조직이 존재하지 않거나 이미 삭제되었습니다.
- **`403 Forbidden`**: [사전 준비 사항](#prerequisites)을 충족하지 않습니다.
- **`409 Conflict`**: 조직이 OIDC SSO를 사용하는 인스턴스의 기본 SSO 프로비저닝 조직이거나, `config.agentBuilder.oauthProviderOrgId` 또는 `fleet.oauth.providerOrgId`에 설정된 조직입니다. 다른 조직을 기본값으로 지정하거나 설정을 변경한 다음 다시 시도하세요.

요청이 수락되면 조직이 비활성화됩니다. 잠시 후 조직의 구성원과 API 키는 더 이상 조직에 접근할 수 없습니다.

## 삭제 상태 확인하기

상태 URL로 `GET` 요청을 보냅니다.

```bash
curl "https://<your-langsmith-host>/api/v1/orgs/<organization_id>/deletion" \
  -H "x-api-key: <your-pat>"
```

삭제가 실행되는 동안 응답에는 `status`와, `requested_at`에 담긴 요청 시각이 포함됩니다.

- **`QUEUED`** 또는 **`RUNNING`**: 삭제가 시작을 기다리거나 진행 중입니다.
- **`RETRYING`**: 삭제가 중단되었으며 자동으로 재개됩니다. 조치할 필요가 없습니다.
- **`FAILED`**: 삭제가 중지되었습니다. `last_failed_at`과 `last_error`가 오류를 설명합니다. [실패한 삭제 다시 시도하기](#retry-a-failed-deletion)를 참고하세요.

삭제가 끝나면 엔드포인트는 `410 Gone`을 반환합니다. 조직에 대해 요청된 삭제가 없거나 삭제가 끝난 지 30일이 넘었으면 엔드포인트는 `404 Not Found`를 반환합니다.

삭제에는 적어도 한 시간이 걸리며, 트레이스 데이터가 많은 조직은 더 오래 걸립니다. 삭제 중에 LangSmith 파드가 다시 시작되면 삭제가 자동으로 재개됩니다. 삭제가 반복해서 중단되면 상태가 `FAILED`로 바뀝니다.

## 실패한 삭제 다시 시도하기

상태가 `FAILED`이면 `last_error`를 확인해 원인을 해결한 다음 `DELETE` 요청을 다시 보내세요. 삭제가 다시 시작되어 남아 있는 데이터를 제거합니다.

## 삭제되는 항목 검토하기

삭제하면 조직과 워크스페이스, 그리고 트레이스, 데이터셋, 실험, 프롬프트, 배포, Fleet 에이전트, 샌드박스, 저장된 파일을 포함한 데이터가 제거됩니다.

다음 항목은 삭제 후에도 유지됩니다.

- **감사 로그 항목**: 삭제 요청을 기록한 항목.
- **다른 조직의 사용자**: 다른 조직에도 속한 사용자의 계정.
- **인스턴스 관리자 계정**: 이메일이 `config.superAdmins`에 있는 계정. 삭제된 조직이 유일한 조직이었더라도 유지됩니다.

## 이전 버전에서 조직 삭제하기

0.18.15 이전 버전의 Helm 차트에서는 ClickHouse에서 조직의 트레이스를 제거하고 Postgres에서 조직을 제거하는 스크립트로 조직을 삭제하세요. 이 스크립트는 Blob 스토리지나 다른 서비스의 데이터를 제거하지 않습니다.

### 스크립트 사전 준비 사항

스크립트를 실행하기 전에 다음을 준비하세요.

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

4. ClickHouse 데이터베이스 자격 증명

    * 호스트
    * 포트
    * 사용자 이름

        * 번들 버전을 사용하는 경우 `default`입니다.

    * 비밀번호

        * 번들 버전을 사용하는 경우 `password`입니다.

    * 데이터베이스 이름

        * 번들 버전을 사용하는 경우 `default`입니다.

5. 스크립트를 실행하는 머신에서 PostgreSQL 데이터베이스로의 연결

    * 번들 버전을 사용하는 경우 postgresql 서비스를 로컬 머신으로 포트 포워딩해야 할 수 있습니다.
    * `kubectl port-forward svc/langsmith-postgres 5432:5432`를 실행해 postgresql 서비스를 로컬 머신으로 포트 포워딩하세요.

6. 스크립트를 실행하는 머신에서 ClickHouse 데이터베이스로의 연결

    * 번들 버전을 사용하는 경우 clickhouse 서비스를 로컬 머신으로 포트 포워딩해야 할 수 있습니다.

        * `kubectl port-forward svc/langsmith-clickhouse 8123:8123`을 실행해 clickhouse 서비스를 로컬 머신으로 포트 포워딩하세요.

    * ClickHouse Cloud를 사용하는 경우 `--ssl` 플래그를 지정하고 포트 `8443`을 사용하세요.

7. 조직을 삭제하는 스크립트

    * [조직 삭제 스크립트](https://github.com/langchain-ai/helm/blob/main/charts/langsmith/scripts/delete_organization_sh)를 내려받으세요.

### 삭제 스크립트 실행하기

다음 명령을 실행해 조직 제거 스크립트를 실행하세요.

```bash
sh delete_organization.sh <postgres_url> <clickhouse_url> --organization_id <organization_id>
```

예를 들어 포트 포워딩과 함께 번들 버전을 사용하는 경우 명령은 다음과 같습니다.

```bash
sh delete_organization.sh "postgres://postgres:postgres@localhost:5432/postgres" "clickhouse://default:password@localhost:8123/default" --organization_id 4ec70ec7-0808-416a-b836-7100aeec934b
```

조직이 더 이상 LangSmith UI에 표시되지 않습니다.
