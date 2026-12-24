<!-- 원문: https://docs.langchain.com/langsmith/script-generate-clickhouse-stats | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# ClickHouse 통계 생성하기

셀프 호스팅 LangSmith 인스턴스의 문제를 해결하는 과정에서 LangChain 팀이 Clickhouse 통계를 생성해 달라고 요청할 수 있습니다. 이 통계는 메모리와 CPU 소비량, 연결 동시성을 이해하는 데 도움이 됩니다.

이 명령은 LangChain 팀과 공유할 수 있는 CSV를 생성합니다.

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

3. `get_clickhouse_stats` 스크립트를 실행할 머신에서 Clickhouse 데이터베이스로의 연결

    * 번들 버전을 사용하는 경우 clickhouse 서비스를 로컬 머신으로 포트 포워딩해야 할 수 있습니다.
    * `kubectl port-forward svc/langsmith-clickhouse 8123:8123`을 실행해 clickhouse 서비스를 로컬 머신으로 포트 포워딩하세요.

4. ClickHouse 통계를 생성하는 스크립트

    * [ClickHouse 통계 스크립트](https://github.com/langchain-ai/helm/blob/main/charts/langsmith/scripts/get_clickhouse_stats.sh)를 내려받으세요.

### clickhouse 통계 생성 스크립트 실행하기

다음 명령을 실행해 통계 생성 스크립트를 실행하세요.

```bash
sh get_clickhouse_stats.sh <clickhouse_url> --output path/to/file.csv
```

예를 들어 포트 포워딩과 함께 번들 버전을 사용하는 경우 명령은 다음과 같습니다.

```bash
sh get_clickhouse_stats.sh "clickhouse://default:password@localhost:8123/default" --output clickhouse_stats.csv
```

이 명령을 실행하면 Clickhouse 통계가 담긴 clickhouse\_stats.csv 파일이 만들어진 것을 볼 수 있습니다.
