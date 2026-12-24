<!-- 원문: https://docs.langchain.com/langsmith/script-delete-traces | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 트레이스 삭제하기

LangSmith UI는 현재 개별 트레이스 삭제를 지원하지 않습니다. 하지만 ClickHouse의 모든 구체화된 뷰(runs_history 뷰 제외)와 runs 및 feedback 테이블 자체에서 트레이스를 직접 제거하면 삭제할 수 있습니다.

이 명령은 트레이스 ID를 인수로 사용하거나 트레이스 ID 목록이 담긴 파일을 사용해 실행할 수 있습니다.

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

3. `delete_trace_by_id` 스크립트를 실행할 머신에서 Clickhouse 데이터베이스로의 연결

    * 번들 버전을 사용하는 경우 clickhouse 서비스를 로컬 머신으로 포트 포워딩해야 할 수 있습니다.
    * `kubectl port-forward svc/langsmith-clickhouse 8123:8123`을 실행해 clickhouse 서비스를 로컬 머신으로 포트 포워딩하세요.

4. 트레이스를 삭제하는 스크립트

    * [트레이스 스크립트](https://github.com/langchain-ai/helm/blob/main/charts/langsmith/scripts/delete_trace_by_id.sh)를 내려받으세요.

!!! warning

    **배치 크기 제한**

    이 스크립트는 배치마다 여러 ClickHouse 테이블에 `DELETE` 뮤테이션을 실행합니다. 대량 삭제는 서비스 중단을 일으킬 수 있습니다.

    - **실행당 최대 트레이스 10,000개**: 더 큰 파일은 나누어 순차적으로 처리하세요.
    - **배치 사이에 대기**: 다음 배치를 시작하기 전에 삭제가 완료될 시간을 두세요.
    - 순차 삭제(더 느리지만 더 안전함)를 하려면 `--sync` 플래그를 사용하세요.

### 단일 트레이스 삭제 스크립트 실행하기

다음 명령을 실행해 단일 트레이스 ID로 트레이스 삭제 스크립트를 실행하세요.

```bash
sh delete_trace_by_id.sh <clickhouse_url> --trace_id <trace_id>
```

예를 들어 포트 포워딩과 함께 번들 버전을 사용하는 경우 명령은 다음과 같습니다.

```bash
sh delete_trace_by_id.sh "clickhouse://default:password@localhost:8123/default" --trace_id 4ec70ec7-0808-416a-b836-7100aeec934b
```

이제 LangSmith UI를 방문하면 지정한 트레이스 ID가 더 이상 존재하지 않고 통계에도 반영되지 않은 것을 볼 수 있습니다.

### 한 줄에 트레이스 ID가 하나씩 있는 파일로 여러 트레이스 삭제 스크립트 실행하기

다음 명령을 실행해 트레이스 ID 목록으로 트레이스 삭제 스크립트를 실행하세요.

```bash
sh delete_trace_by_id.sh <clickhouse_url> --file <path/to/foo.txt>
```

예를 들어 포트 포워딩과 함께 번들 버전을 사용하는 경우 명령은 다음과 같습니다.

```bash
sh delete_trace_by_id.sh "clickhouse://default:password@localhost:8123/default" --file path/to/traces.txt
```

이제 LangSmith UI를 방문하면 지정한 트레이스가 모두 제거된 것을 볼 수 있습니다.

## 문제 해결

### "Could not find trace IDs" 오류

트레이스 ID를 찾을 수 없다는 오류 메시지가 표시되면 명령에 `--ssl` 플래그를 추가하세요. 이 플래그가 없으면 스크립트가 ClickHouse에 제대로 연결하지 못해 잘못된 "trace ID not found" 오류가 발생할 수 있습니다.

SSL 플래그를 사용한 예제입니다.

```bash
sh delete_trace_by_id.sh "clickhouse://default:password@localhost:8123/default" --file path/to/traces.txt --ssl
```

삭제 스크립트를 실행하기 전에 `clickhouse-cli`로 ClickHouse에 직접 연결해 트레이스 ID를 쿼리하여 트레이스가 존재하는지 확인할 수도 있습니다.

### 대량 삭제 후 서비스 중단

많은 트레이스를 삭제한 뒤 서비스가 응답하지 않으면 삭제 큐가 과부하 상태일 가능성이 높습니다.

**예방:** 삭제를 실행당 트레이스 10,000개로 제한하고, 삭제가 처리되도록 배치 사이에 몇 분씩 기다리세요.

대량 삭제 후 문제가 발생하면 [지원팀](https://support.langchain.com/)에 문의하세요.
