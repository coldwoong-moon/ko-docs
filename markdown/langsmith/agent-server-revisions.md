<!-- 원문: https://docs.langchain.com/langsmith/agent-server-revisions | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Agent Server 리비전

LangSmith Cloud에서 Agent Server의 리비전을 만들고 관리합니다.

리비전은 애플리케이션의 한 버전을 LangSmith Cloud의 기존 Agent Server에 배포합니다. 리비전을 만들면 다른 Agent Server를 만들지 않고 코드 변경 사항을 릴리스할 수 있습니다.

## 리비전 만들기

[Agent Server를 만들면](deploy-to-cloud.md) LangSmith가 첫 리비전을 만듭니다. 이후 리비전은 LangSmith UI나 LangGraph CLI로 만듭니다.

=== "LangSmith UI"

    [LangSmith UI](https://smith.langchain.com)에서 **Agent Servers**를 선택한 다음 Agent Server를 선택합니다.

    1. **Details** 아래의 **Revisions** 섹션에서 **+ New Revision**을 선택합니다.
    1. **New Revision** 모달에서 파일 이름을 포함해 [API 구성 파일](cli.md#configuration-file)의 전체 경로를 지정합니다. 예를 들어 파일이 저장소 루트에 있으면 `langgraph.json`을 입력합니다.
    1. [Studio](studio.md)를 통해 Agent Server를 공유할 수 있게 할지 선택합니다.
    1. 환경 변수와 비밀을 추가, 제거, 업데이트합니다. 양식에는 저장된 값이 표시되지 않습니다. 값을 유지하려면 **Unchanged**로 두고, 바꾸려면 새 값을 입력합니다. 자세한 내용은 [환경 변수](https://docs.langchain.com/langsmith/env-var-cloud)를 참고하세요.
    1. **Submit**을 선택합니다. LangSmith가 리비전을 배포 대기열에 넣습니다.

=== "LangGraph CLI"

    프로젝트 디렉터리에서 `langgraph deploy`를 다시 실행합니다. 이 명령은 이름으로 기존 Agent Server를 찾아 최신 코드 변경 사항으로 리비전을 만듭니다.

    ```shell
    langgraph deploy
    ```

    ID로 Agent Server를 지정하려면 다음을 실행합니다.

    ```shell
    langgraph deploy --agent-server-id <AGENT_SERVER_ID>
    ```

    Agent Server ID를 보려면 다음을 실행합니다.

    ```shell
    langgraph deploy list
    ```

    !!! note

        CLI의 업데이트 지원 여부는 Agent Server가 어디에서 만들어졌는지만이 아니라 소스와 빌드 모드에 따라 달라집니다. 관리형 레지스트리에 푸시하는 로컬 빌드에는 `internal_docker` 소스가 필요합니다. 직접 관리하는 레지스트리를 사용하는 Agent Server에는 `--push-to`나 `--image-uri`를 사용하세요. [CLI 레퍼런스](cli.md#deploy)를 참고하세요.

## 활성 실행이 있는 Agent Server 업데이트하기

업데이트할 때는 이전 리비전이 종료되기 전에 활성 백그라운드 실행이 멈출 시간이 주어집니다. 리비전을 만들기 전에 모든 실행이 끝나기를 기다릴 필요는 없습니다.

새 리비전이 정상 상태가 되면 LangSmith가 이전 리비전에 종료 신호를 보냅니다. 종료 유예 기간의 기본값은 `180`초입니다. 더 오래 걸리는 실행에 시간을 더 주려면 [`BG_JOB_SHUTDOWN_GRACE_PERIOD_SECS`](https://docs.langchain.com/langsmith/env-var-cloud#bg_job_shutdown_grace_period_secs)를 구성하세요. LangSmith Cloud에서 파드 종료 유예 기간은 최대 1시간으로 제한됩니다. LangSmith가 그 시간의 일부를 종료 정리 작업에 확보해 두므로, 워커가 드레인할 수 있는 시간은 1시간보다 짧습니다.

### 드레인된 실행을 체크포인트에서 재개하기

드레인된 실행의 재개 기능이 활성화되어 있으면, 이전 리비전은 대상이 되는 실행에 다음 슈퍼스텝 경계에서 멈추도록 요청합니다. 실행은 첫 단계를 끝내야 드레인될 수 있으므로, 첫 단계가 유예 기간보다 오래 걸리는 실행은 대신 취소됩니다.

- **드레인된 실행**: 각 실행은 `pending`으로 돌아갑니다. 다음으로 사용 가능한 워커가 체크포인트된 작업을 반복하지 않고 실행의 최신 체크포인트에서 재개합니다. 드레인은 [`BG_JOB_MAX_DRAINS`](https://docs.langchain.com/langsmith/env-var-cloud#bg_job_max_drains)로 설정한 실행당 한도에 포함되며, 기본값은 `50`입니다. [`BG_JOB_MAX_RETRIES`](https://docs.langchain.com/langsmith/env-var-cloud#bg_job_max_retries)에는 포함되지 않습니다.
- **유예 기간이 끝났을 때 아직 단계 안에 있는 실행**: 서버가 실행을 취소하고 재시도를 위해 `pending`으로 되돌립니다. Python 실행이 스레드의 최신 체크포인트를 기록했다면, 워커는 원래 입력이나 명령을 다시 보내지 않고 이 체크포인트로 재개합니다.

!!! note

    드레인된 실행의 재개에는 `langgraph>=1.2.15`를 사용하는 Postgres 기반 배포가 필요합니다. 이를 지원한 첫 안정 릴리스는 Agent Server v0.17.0이며, [`FF_RESUME_DRAINED_RUNS`](https://docs.langchain.com/langsmith/env-var-cloud#ff_resume_drained_runs) 플래그로 제어되었습니다. v0.17.0부터 v0.19.x까지는 플래그를 `true`로 설정해야 켜집니다. v0.20.0rc1부터는 기본으로 켜져 있습니다.

종료할 때 서버는 JavaScript 실행과 상태 비저장 실행에 드레인을 요청하는 대신 유예 기간 동안 끝낼 시간을 줍니다. 상태 비저장 실행에는 재개할 체크포인트가 없습니다.

그래프 코드가 드레인 요청에 대응하는 방법은 [정상 종료](https://docs.langchain.com/oss/python/langgraph/fault-tolerance#graceful-shutdown)를 참고하세요.

### 드레인된 실행의 재개 없이 실행 재시도하기

드레인된 실행의 재개 기능이 비활성화되어 있으면, 이전 워커는 유예 기간 안에 활성 실행이 끝나기를 기다립니다.

- **유예 기간 안에 끝나는 실행**: 이전 리비전에서 완료됩니다.
- **유예 기간을 초과하는 실행**: 서버가 실행을 취소하고 재시도를 위해 `pending`으로 되돌립니다. 워커는 원래 입력이나 명령을 다시 보내지만, Python 그래프가 같은 실행의 체크포인트를 로드하면 여전히 재개할 수 있습니다. 재개할 수 있는 체크포인트가 없으면 재시도가 이전 작업을 반복할 수 있습니다. `BG_JOB_MAX_RETRIES`는 첫 시도를 포함한 총 시도 횟수를 제한하며, 기본값은 `3`입니다.

### 롤아웃 모범 사례

- **체크포인트가 새 코드와 호환되도록 유지하세요.** 재개된 실행은 새 리비전에서 실행될 수 있습니다. 기존 체크포인트가 아직 참조하는 노드 이름과 상태 필드를 유지하세요. 그래프와 상태를 안전하게 변경하는 패턴은 [LangGraph 하위 호환성](https://docs.langchain.com/oss/python/langgraph/backward-compatibility)을 참고하세요.
- **외부 부수 효과를 멱등하게 만드세요.** 마지막 체크포인트 이후의 작업은 다시 실행될 수 있습니다. 예를 들어 [안정적인 멱등성 키](https://docs.langchain.com/oss/python/langgraph/fault-tolerance#protect-side-effects-with-an-idempotency-key)를 사용해 외부 쓰기가 중복되지 않게 하세요.
- **워크로드에 맞게 종료 유예 기간을 정하세요.** 드레인이 활성화되어 있으면 노드 재시도를 포함해 예상되는 가장 긴 [슈퍼스텝](https://docs.langchain.com/oss/python/langgraph/graph-api#graphs)이 끝날 수 있는 시간을 주세요. 긴 노드가 유예 기간을 자주 초과한다면 더 짧은 단계로 나누세요. 유예 기간은 코드를 롤아웃하기 전에 실행 중인 리비전에 설정하세요. 새로 들어오는 리비전에서만 변경하면 이전 워커의 유예 기간이 늘어나지 않습니다.

## 리비전 중단하기

리비전이 멈춰서 다른 리비전을 배포할 수 없을 때만 리비전을 중단하세요.

!!! warning

    중단된 리비전의 동작은 정의되어 있지 않습니다. LangChain은 앞으로 이 기능을 제거할 수 있습니다.

리비전을 중단하려면 다음과 같이 합니다.

1. **Agent Servers** 화면에서 Agent Server를 선택합니다.
1. **Revisions** 표에서 해당 리비전의 메뉴 아이콘을 선택합니다.
1. **Interrupt**를 선택합니다.
1. 확인 메시지를 검토한 다음 **Interrupt revision**을 선택합니다.

## 함께 보기

- [Agent Server 모니터링하기](monitor-agent-server.md)
- [Agent Server 관리하기](manage-agent-server.md)
