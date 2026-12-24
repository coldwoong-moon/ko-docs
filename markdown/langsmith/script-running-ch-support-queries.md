<!-- 원문: https://docs.langchain.com/langsmith/script-running-ch-support-queries | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# ClickHouse에 지원 쿼리 실행하기

이 Helm 저장소에는 LangSmith UI가 현재 직접 지원하지 않는 출력을 만드는 쿼리가 들어 있습니다(예: Clickhouse에서 쿼리 예외 로그 가져오기).

이 명령은 이름과 비밀번호가 포함된 clickhouse 연결 문자열(시크릿 관리자 호출로 전달할 수 있음)을 받아 입력 파일의 쿼리를 실행합니다. 아래 예제에서는 `support_queries/clickhouse` 디렉터리의 `ch_get_query_exceptions.sql` 입력 파일을 사용합니다.

### 사전 준비 사항

다음 도구와 항목이 준비되어 있는지 확인하세요.

1. kubectl

    * [https://kubernetes.io/docs/tasks/tools/](https://kubernetes.io/docs/tasks/tools/)

2. Clickhouse 데이터베이스 자격 증명

    * 호스트
    * 포트
    * 사용자 이름

        * 번들 버전을 사용하는 경우 `default`입니다.

    * 비밀번호

        * 번들 버전을 사용하는 경우 `password`입니다.

    * 데이터베이스 이름

        * 번들 버전을 사용하는 경우 `default`입니다.

3. 마이그레이션 스크립트를 실행할 머신에서 Clickhouse 데이터베이스로의 연결

    * 번들 버전을 사용하는 경우 clickhouse 서비스를 로컬 머신으로 포트 포워딩해야 할 수 있습니다.
    * `kubectl port-forward svc/langsmith-clickhouse 8123:8123`을 실행해 clickhouse 서비스를 로컬 머신으로 포트 포워딩하세요.

4. 지원 쿼리를 실행하는 스크립트

    * [ClickHouse 지원 쿼리 스크립트](https://github.com/langchain-ai/helm/blob/main/charts/langsmith/scripts/run_support_query_ch.sh)를 내려받으세요.

### 쿼리 스크립트 실행하기

다음 명령을 실행해 원하는 쿼리를 실행하세요.

```bash
sh run_support_query_ch.sh <clickhouse_url> --input path/to/query.sql
```

예를 들어 포트 포워딩과 함께 번들 버전을 사용하는 경우 명령은 다음과 비슷할 수 있습니다.

```bash
sh run_support_query_ch.sh "clickhouse://default:password@localhost:8123/default" --input support_queries/clickhouse/ch_get_query_exceptions.sql
```

이 명령은 지난 7일 동안 Clickhouse에서 예외가 발생한 모든 쿼리의 쿼리 로그를 출력합니다. 이를 파일로 추출하려면 `--output path/to/file.csv` 플래그를 추가하세요.
