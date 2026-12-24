<!-- 원문: https://docs.docker.com/ai/docker-agent/guides/headless/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 헤드리스 및 CI 환경에서 에이전트 실행하기

_TUI 없이 Docker Agent를 실행합니다. 구조화된 JSON 출력, 이벤트 훅, 샌드박스를 사용한 CI 격리, GitHub Actions 예시를 다룹니다._

## `--exec` 모드 기본 사항 {#--exec-mode-basics}

`--exec`는 대화형 TUI 없이 에이전트를 실행합니다. 출력은 표준 출력으로 보내지고 대화가 끝나면 프로세스가 종료됩니다. 스크립트, CI, 터미널이 없는 모든 환경에서 사용하는 모드입니다.

```bash
# One-shot task, message as an argument
$ docker agent run --exec agent.yaml "Summarize the open issues in this repo"

# Pipe the message via stdin instead
$ echo "Summarize the open issues in this repo" | docker agent run --exec agent.yaml -

# Multiple messages are processed as a multi-turn conversation, in order
$ docker agent run --exec agent.yaml "question 1" "question 2" "question 3"
```

전체 플래그 레퍼런스는 [`docker agent run --exec`](../../features/cli/index.md#docker-agent-run---exec)를 참고하세요.

## 대용량 입력 전략 선택하기

Docker Agent에는 큰 문서, 파일, 데이터 세트를 에이전트에 전달하는 서로 무관한 여러 메커니즘이 있습니다. 어떤 것이 적합한지는 콘텐츠가 Docker Agent를 실행하는 머신의 로컬에 있는지, 얼마나 자주 다시 참조해야 하는지, 에이전트를 CLI/TUI로 구동하는지 아니면 HTTP 서버 중 하나로 구동하는지에 따라 달라집니다.

| 상황 | 사용할 기능 | 참고 |
| --- | --- | --- |
| 대화형 턴 하나에 사용할 디스크의 파일 | TUI의 `@path` 또는 `/attach`([파일 첨부](../../features/tui/index.md#file-attachments) 참고), 시작 시 `--attach`(`--exec`뿐 아니라 대화형 TUI 실행에도 똑같이 초기 입력을 제공), 또는 `--exec`에서의 `/attach` | 로컬 파일 시스템에서 읽고, 로컬 허용 검사를 통과하면 메시지에 인라인으로 포함됩니다. 로컬(`--remote`가 아닌) 실행이나 `--remote` 실행의 *첫* 메시지에서는 Docker Agent 자체의 인바운드 HTTP 경계를 넘지 않습니다. 하지만 원격 실행의 *이후* 메시지에 추가된, 로컬에서 확인된 첨부 파일은 이 경계를 넘습니다. 아래의 원격 런타임 행을 참고하세요. 허용 검사 자체와 거부가 보고되는 방식은 진입점마다 다릅니다. 아래의 읽기 시점 제한을 참고하세요. |
| 에이전트의 모든 턴에서 보아야 하는 지침이나 컨텍스트 | 에이전트 구성의 `add_prompt_files` 또는 CLI의 `--prompt-file`([프롬프트 파일](../../configuration/agents/index.md#prompt-files) 참고) | 매 턴마다 디스크에서 **전체를** 다시 읽어 지침 컨텍스트로 주입합니다. 로컬 방식이며 HTTP 업로드가 아니고 위의 첨부 파일 인라인 검사도 적용되지 않습니다. 메모리와 모델의 컨텍스트 윈도가 실질적인 상한입니다. |
| **로컬** 헤드리스 실행에 한 번 사용할 텍스트 | `--remote` 없이 표준 입력 사용(위의 [`--exec` 모드 기본 사항](#--exec-mode-basics) 참고) | 파이프로 전달한 텍스트가 곧바로 메시지가 됩니다. Docker Agent 자체의 인바운드 HTTP 경계를 넘지 않고 자체 크기 상한도 없지만, Docker Agent가 HTTP를 통해 모델이나 제공자에게 전달할 수는 있습니다. |
| **원격** 런타임을 구동하는 일회성 텍스트 | `docker agent run --remote ... -`에 표준 입력 사용 | CLI는 이 표준 입력 텍스트를 네이티브 API 실행 요청으로 직렬화하여 `--remote` 주소가 가리키는 Docker Agent 서버로 보냅니다. 대상은 `serve api` 프로세스이거나 다른 실행의 [`--listen`](../../features/api-server/index.md#listen) 제어 플레인이며, `serve chat`은 절대 아닙니다. 따라서 해당 서버 자체의 제한이 적용됩니다. `serve api`는 구성 가능한 `--max-request-size`, `--listen` 제어 플레인은 구성할 수 없는 고정된 1 MiB 상한입니다. 아래의 HTTP 본문 제한을 참고하세요. 이 *초기* 요청에는 메시지 텍스트만 담깁니다. 현재는 변환 과정에서 첫 메시지에 대해 로컬에서 확인된 첨부 파일(`@path`/`/attach`, `--attach`)이 전송 전에 제거됩니다. 같은 원격 실행의 *이후* 메시지, 즉 에이전트가 아직 작업 중일 때 기본 조종(steer) 동작이나 명시적 후속 메시지(Alt+Enter)로 보내는 메시지는 로컬에서 확인된 첨부 파일을 네이티브 API 요청의 일부로 전달합니다. 따라서 같은 제한에 포함되며, 크기를 초과한 다른 요청과 마찬가지로 413이 발생할 수 있습니다. 클라이언트 측 `--prompt-file` 값은 어느 경우에도 원격 런타임으로 전달되지 **않습니다**. 에이전트 자체에 구성된 프롬프트 파일(`add_prompt_files`)은 여전히 확인되지만, 서버의 파일 시스템에서 확인됩니다. |
| 반복해서 질의할 문서 모음 또는 인라인으로 넣기에 너무 큰 문서 모음 | [`rag` 도구 세트](../../tools/rag/index.md) | 백그라운드에서 한 번 색인되며, 각 질의는 전체 모음 대신 관련 있는 청크만 컨텍스트로 가져옵니다. |
| HTTP를 통해 Docker Agent를 구동하는 OpenAI 호환 클라이언트 | [Chat Server](../../features/chat-server/index.md) | OpenAI 스타일의 `text` 및 [`image_url`](../../features/chat-server/index.md#image-inputs) 콘텐츠 파트를 받습니다. 전체 요청은 단일 HTTP 본문으로 전송되며 해당 서버의 `--max-request-size`로 제한됩니다. 데이터 URL의 바이트는 여기에 포함됩니다. 반면 원격 `http(s)://` 이미지 URL은 채팅 서버가 가져오지 않고 제공자에게 전달되며, 해당 제공자나 모델이 지원하는 경우에만 동작합니다. |
| Docker Agent 자체의 세션/제어 프로토콜을 구동하는 네이티브 통합 | [API Server](../../features/api-server/index.md) | 크기가 제한된 단일 HTTP 본문을 통해 문서화된 세션, 실행, 이벤트 스트리밍 흐름을 지원합니다. *제공하지 않는* 업로드 규약은 아래 참고 사항을 확인하세요. |
| 이미 실행 중인 대화형 세션을 구동하는 감독 프로세스 | 연결된 실행의 [`--listen`](../../features/api-server/index.md#listen) 제어 플레인 | API 서버와 같은 세션/후속 메시지/이벤트 스트리밍 API를 노출하지만, 요청 본문 상한이 구성할 수 없는 고정된 1 MiB이고 `--auth-token`이 없습니다. 이 인터페이스에는 `--max-request-size`나 `--auth-token` 플래그가 없습니다. 루프백 TCP와 로컬 소켓만 허용됩니다. 원격 접근이 필요하면 인증을 수행하는 리버스 프록시가 해당 로컬 리스너에 연결하도록 할 수 있습니다. |

서로 독립적인 세 가지 상한이 적용되며, 하나에 걸렸다고 해서 나머지에 대해 알 수 있는 것은 없습니다.

1. **HTTP 본문 제한**: Docker Agent의 세 가지 인바운드 HTTP 인터페이스인 `docker agent serve api`, `docker agent serve chat`, 대화형 실행의 [`--listen`](../../features/api-server/index.md#listen) 제어 플레인에 도달하는 모든 요청에 적용됩니다. `docker agent run --remote ... -`는 표준 입력으로 네이티브 실행 요청을 만들어 원격 주소가 가리키는 `serve api` 또는 `--listen` 제어 플레인으로 보냅니다. 다른 프로토콜을 사용하는 `serve chat`으로는 절대 보내지 않습니다. `serve api`와 `serve chat`은 각각 자체 `--max-request-size`(기본값 1 MiB, 구성 가능)를 적용하고 이를 넘으면 `413 Request Entity Too Large`를 반환합니다. `--listen` 제어 플레인은 같은 1 MiB 기본값을 적용하지만 이를 변경할 `--max-request-size` 플래그(또는 `--auth-token`)를 제공하지 않습니다. 값이 고정되어 있으므로 요청을 줄이는 것이 유일한 해결책입니다. 진단하고 해결하는 방법은 [문제 해결: HTTP 413](../troubleshooting/index.md#http-413-request-body-too-large)을 참고하세요. 로컬(`--remote`가 아닌) 표준 입력과 프롬프트 파일은 이 경계를 절대 넘지 않습니다. 로컬에서 확인된 `@path`/`/attach`/`--attach` 첨부 파일도 원격 실행의 초기 메시지에서는 경계를 넘지 않지만, 같은 원격 실행의 이후 조종 메시지나 후속 메시지에 추가된 첨부 파일은 넘습니다. 위의 원격 런타임 행을 참고하세요.
2. **경로에 따라 다른 로컬 읽기 시점 제한**: TUI와 비 TUI(CLI/`--exec`)의 메시지 구성은 동일한 텍스트/바이너리 규칙을 공유하지 않습니다. TUI(`/attach`와 입력한 `@path` 참조 모두)는 파일 유형을 확인하기 *전에* 모든 파일 참조에 하나의 일률적인 크기 상한을 적용합니다. 비 TUI 구성, 즉 CLI의 `--attach` 플래그와 `--exec` 자체의 `/attach` 파싱은 자체 상한까지 텍스트를 인라인으로 넣고, 지원되는 바이너리 파일(이미지, PDF)은 상한이 더 높은 별도 경로로 넘깁니다. 따라서 `--attach`/`--exec`에서는 문제없는 바이너리 파일도 TUI의 일률적이고 더 낮은 상한에는 너무 클 수 있습니다. 어느 쪽이든 너무 큰 파일은 조용히 잘리거나 메모리를 소진하지 않고 거부되지만, 실제로 거부 사실을 알려 주는지는 인터페이스에 따라 다릅니다. 대화형 TUI의 `/attach` 명령만 눈에 보이는 오류 알림을 표시하고 파일 선택기로 대체합니다. 단순 `@path` 참조는 입력하는 동안 추정적으로만 검사되며, 여기서 거부되면 디버그 수준으로만 기록되고 화면 알림 없이 참조가 메시지에 일반 텍스트로 남습니다. 대화형 TUI 밖에서는 CLI의 `--attach` 플래그도, `--exec`의 `/attach`(TUI의 알림 흐름이 아니라 `--attach`와 같은 비 TUI 구성 및 거부 경로를 재사용)도 일반 실행 출력에 거부된 첨부 파일에 관한 내용을 표시하지 않습니다. 메시지는 텍스트 전용으로 대체되고, 이유는 `--debug`를 활성화했을 때 디버그 로그에서만 볼 수 있습니다. 프롬프트 파일(`add_prompt_files`/`--prompt-file`)에는 이에 해당하는 보호 장치가 없습니다. 크기와 관계없이 매 턴마다 전체를 읽으므로, 실제로 이를 제한하는 것은 메모리와 모델의 컨텍스트 윈도입니다.
3. **모델/제공자의 컨텍스트 및 미디어 제한**: 앞의 두 단계를 통과한 콘텐츠도 모델의 토큰/컨텍스트 윈도에 들어가야 하며, 바이너리 첨부 파일(이미지, PDF, 오디오, 비디오)은 모델이 해당 미디어 유형을 지원한다고 선언한 경우에만 동작합니다([첨부 파일 기능 재정의](../../configuration/models/index.md#attachment-capability-overrides) 참고). 컨텍스트 윈도 초과는 위의 두 제한과는 별개의 실패입니다. [컨텍스트 윈도 초과](../troubleshooting/index.md#context-window-exceeded)를 참고하세요.

!!! note "Note"

    **파일 업로드 엔드포인트 없음**

    Docker Agent의 세 가지 인바운드 HTTP 인터페이스(API 서버, 채팅 서버, 연결된 실행의 `--listen` 제어 플레인)는 모두 멀티파트 파일 업로드 엔드포인트를 제공하지 않으며, 사용자를 대신해 원격 URL을 가져오지도 않습니다. 채팅 서버의 `image_url` 지원은 원격 URL을 제공자에게 그대로 전달하기만 합니다(위 표 참고). 콘텐츠는 로컬로(`@path`/`/attach`, 프롬프트 파일, `rag`) 또는 해당 서버가 이미 문서화한 HTTP 메시지 본문에 직접 포함되어 에이전트에 도달합니다. 이들 중 어디에도 별도의 첨부 파일 채널은 없습니다.

## 기계가 읽을 수 있는 구조화된 출력

`--exec` 실행의 출력을 쉽게 파싱할 수 있게 하는 독립적인 요소는 두 가지입니다. 대화 기록이 출력되는 방식과 모델 자체의 답변이 취하는 형태입니다.

**`--json`**은 대화 기록 자체를 사람이 읽을 수 있는 텍스트에서 줄바꿈으로 구분된 JSON으로 바꿉니다. 서식 있는 텍스트에 도구 호출 상자가 섞여 나오는 대신, 런타임 이벤트(메시지, 도구 호출, 도구 결과, 오류 등)마다 JSON 객체 하나가 출력됩니다. `jq`나 NDJSON을 인식하는 로그 처리기에 파이프로 연결하세요.

```bash
$ docker agent run --exec agent.yaml --json "List the 5 largest files in this repo" | jq -c 'select(.type == "agent_choice")'
```

**`--last`**는 대화 기록을 건너뛰고, 모든 턴이 끝난 후 사고 과정, 도구 호출/결과, 중간 응답 없이 에이전트의 최종 답변만 출력합니다.

```bash
$ docker agent run --exec --last agent.yaml "Generate a report"
$ docker agent run --exec --last --json agent.yaml "Generate a report" > report.json
```

`--last --json`을 사용하면 구조화된 JSON 답변은 JSON 값으로 직접 출력되고, 일반 텍스트 답변은 JSON 문자열로 인코딩됩니다. `--json`이 없으면 답변이 텍스트로 출력됩니다. 네이티브 방식과 도구 방식의 구조화된 출력 모두에서 동작합니다. 실패한 실행은 부분 답변을 출력하지 않습니다. `--json`과 마찬가지로 `--last`는 대기 중인 도구 확인과 정보 요청(elicitation)에 대해 프롬프트를 표시하지 않고 거절합니다. 도구를 사용하려면 무인 실행용 안전 정책이나 권한 허용 목록을 구성하세요.

**`structured_output`**은 `--json`과 별개로, *모델 자체의 응답*을 에이전트에 정의한 JSON 스키마로 제한합니다. 후속 코드에서 자유 형식의 글이 아니라 예측 가능한 형태(발견 사항 목록, 분류 등)의 모델 답변이 필요할 때 사용하세요. 전체 필드 레퍼런스는 [구조화된 출력](../../configuration/structured-output/index.md)을 참고하세요. `--exec`에서 `--json`과 함께 사용하면 파싱 가능한 대화 기록과 스키마로 검증된 최종 답변을 모두 얻을 수 있습니다.

## 이벤트에 반응하기

`--on-event <type>=<cmd>`는 지정한 유형의 이벤트가 발생할 때마다 셸 명령을 실행하며, 이벤트의 JSON 페이로드를 명령의 표준 입력으로 전달합니다. 모든 이벤트 유형과 일치시키려면 `*=<cmd>`를 사용하세요. 이 플래그는 반복해서 지정할 수 있습니다.

!!! warning "Warning"

    **`--on-event`는 `--exec`에서 아무 동작도 하지 않음**

    이벤트 훅은 대화형 App의 이벤트 버스에 설치됩니다. `docker agent run --exec` 실행은 이 연결이 이루어지기 전에 반환되므로, 여기서 `--on-event`는 오류도 없고 훅도 실행되지 않은 채 조용히 무시됩니다. `--on-event`는 일반 대화형 실행이나 `--lean`(대체 화면만 건너뛸 뿐 훅은 여전히 설치함)과 함께 사용하세요. 헤드리스 `--exec` 실행에서는 `--json` NDJSON 스트림을 직접 파싱하고 관심 있는 이벤트에서 셸 명령을 실행하면 같은 효과를 얻을 수 있습니다. 예를 들어 턴이 정상적으로 끝날 때 발생하는 `stream_stopped`를 사용할 수 있습니다.

```bash
# Post a Slack notification when the agent finishes a turn (interactive or --lean only)
$ docker agent run agent.yaml --lean --on-event stream_stopped="./notify-slack.sh" "Fix the failing test"

# Log every event to a file for later inspection
$ docker agent run agent.yaml --lean --on-event "*=cat >> events.ndjson" "Fix the failing test"

# Headless equivalent: capture the --json NDJSON stream, then react to it yourself
$ docker agent run --exec agent.yaml --json "Fix the failing test" | tee events.ndjson
$ jq -e 'select(.type == "stream_stopped")' events.ndjson >/dev/null && ./notify-slack.sh
```

훅은 비동기로 실행되며 완료를 기다리지 않습니다. 각 훅은 실행 자체의 컨텍스트에서 분리된 상태로 생성되고, 프로세스는 실행이 끝나는 즉시 아직 진행 중인 훅 하위 프로세스를 기다리거나 신호를 보내지 않고 종료됩니다(`os.Exit`). 훅 자체의 실패는 로그에 기록되지만 실행을 실패시키지는 않습니다. 이와 별개로 프로세스 종료 시점에 훅이 어떻게 되는지는 정해져 있지 않습니다. 고아 프로세스로 계속 실행될 수도 있고, 작업을 감독하는 주체(컨테이너를 정리하는 CI 러너, 프로세스 그룹을 종료하는 셸 등)에 의해 종료될 수도 있으며, 이는 docker-agent가 보장하는 것이 아니라 환경에 따라 달라집니다. 프로세스가 종료되기 전에 반드시 끝나야 하는 작업에는 `--on-event`에 의존하지 마세요. 실행되었다는 증거가 필요하면 훅 스크립트가 스스로 분리되게 하거나(예: `nohup`/`disown`) 자체 완료 표시를 기록하게 하세요.

## CI에서 무인 실행하기

대화형으로 실행하면 `allow` 권한 패턴에 해당하지 않는 한 도구 호출이 실행되기 전에 TUI가 확인을 요청합니다. CI에는 이 프롬프트에 답할 사람이 없으므로, 무인 `--exec` 실행에는 묻지 않고 실행할 수 있는 항목에 대한 명시적인 정책이 필요합니다. 정책이 없으면 모델이 시도하는 모든 도구 호출이 바로 거부됩니다(프롬프트를 표시할 표준 입력이 없으므로 정책 없는 `--exec`는 사용자를 대신해 "no"라고 답합니다. 위의 [`--json`의 자동 거부 동작](#structured-output-for-machines) 참고).

여기서는 서로 다른 두 가지 질문이 나오며, 이를 구분해 두는 것이 좋습니다.

- **무엇을 묻지 않고 실행하도록 허용하는가?** 안전 모드(`--safety strict|balanced|restricted|autonomous`, `--yolo`는 `autonomous`의 레거시 표기)와 권한 허용 목록이 이 질문에 답합니다.
- **모델이 실행해서는 안 되는 것을 실행하면 어떻게 되는가?** 이 질문에는 `--sandbox`만 답할 수 있습니다. 이 절의 나머지 부분에서는 그 이유를 설명하며, 이 구분을 핵심으로 다룹니다.

### `--sandbox`: 격리 경계

신뢰할 수 없거나 자율적인 에이전트, 즉 승인을 지켜보는 사람 없이 동작하는 모든 에이전트에는 더 정교한 허용 목록이 아니라 **`--sandbox`가 선택해야 할 격리 경계입니다**. 이 모드는 셸 호출을 포함한 전체 에이전트를 [`sbx`](../../../../sandboxes/index.md)가 관리하는 VM 안에서 실행합니다. 오작동하거나 프롬프트 인젝션에 당한 에이전트는 어떤 명령을 실행하든 마운트된 작업 디렉터리 밖의 어떤 것도 건드릴 수 없고 다른 호스트/CI 상태에도 접근할 수 없습니다. 이 VM은 일회용이거나 임시적인 것이 아닙니다. 현재 작업 공간 및 마운트 구성과 일치하는 샌드박스는 세션이 끝날 때 제거되지 않고 유지되어 이후 실행에서 재사용됩니다([동작 방식](../../configuration/sandbox/index.md#how-it-works) 참고). 전체 플래그 레퍼런스, `sbx` 요구 사항, 네트워크 허용 목록, 키트 스테이징 동작은 [샌드박스 모드](../../configuration/sandbox/index.md)를 참고하세요.

```bash
$ docker agent run --sandbox --exec agent.yaml --json "Fix the failing test"
```

피해 범위가 VM 경계로 제한되므로 `--sandbox`는 CI에서의 무인 운영도 합리적으로 만들어 주며, 기본적으로 바로 그렇게 동작합니다. `--yolo`나 `--safety` 플래그를 직접 전달하지 않았다면 `--sandbox`는 VM 안에서 실행하는 에이전트 프로세스에 `--yolo`를 주입합니다. 따라서 위 명령은 이미 확인 프롬프트 없이 무인으로 실행됩니다. `--yolo`를 명시적으로 전달하는 것(`--sandbox --yolo --exec ...`)도 동일하며 스크립트에서 의도를 더 분명히 할 수 있지만 선택 사항입니다. 샌드박스 안에서도 확인 프롬프트를 유지하려면 더 엄격한 모드를 선택하거나(`--sandbox --safety strict`) `--yolo=false`로 레거시 기본값을 해제하세요. `--sandbox`는 두 안전 플래그가 모두 설정되지 않았을 때만 `--yolo`를 채웁니다.

많은 호스팅 러너처럼 CI 제공자가 이미 각 작업을 별도의 일회용 VM이나 컨테이너에서 실행하고, 작업이 끝난 뒤 러너에 남는 것이 중요하지 않다면 그것만으로도 격리 경계가 될 수 있습니다. 그래도 `--sandbox`는 CI 제공자와 무관하게 같은 보장을 제공하며, 에이전트가 지속적으로 유지되는 자체 호스팅 러너, 오래 실행되는 컨테이너, 개인 워크스테이션에서 실행되는 순간부터 중요해집니다.

### 경계가 아닌 심층 방어: 권한과 셸 명령 일치 검사

권한 허용 목록(에이전트의 `permissions.allow` 또는 전역 `settings.permissions.allow`, [권한](../../configuration/permissions/index.md) 참고)과 balanced 안전 모드의 셸 분류기([안전 모드](../../configuration/permissions/index.md#safety-modes) 참고)는 묻지 않고 실행되는 항목을 좁힙니다. 잘 사용하면 프롬프트가 표시되는 빈도를 줄이고 명백히 파괴적인 호출을 실행 전에 잡아냅니다. 하지만 보안 경계는 **아닙니다**.

- 둘 다 셸 명령 **문자열**(`permissions`의 경우 도구의 인수)을 대조하는 방식으로 동작합니다. 분류기의 안전 목록은 셸 메타 문자(`;`, `&`, `|`, `<`, `>`, 백틱, `$(`, 줄바꿈. 공백 유무와 무관)가 포함된 명령을 안전하다고 보증하지 않습니다. 따라서 `ls && rm -rf ~`, `grep foo|rm -rf /`, `grep x > /etc/passwd`는 모두 안전 판정을 물려받지 않고 확인 단계로 넘어갑니다. 그러나 문자열 일치로는 명령이 실제로 무엇을 *하는지* 여전히 판단할 수 없습니다. 다음 항목을 참고하세요.
- 일반적으로 명령 문자열과 인수 일치 검사는 명령이 실제로 무엇을 하는지 판단할 수 없습니다. 동적으로 만들어진 문자열, 특이한 따옴표 형식, 래퍼 스크립트는 고정된 어떤 패턴 집합도 빠져나갈 수 있습니다.

무인 실행을 위해 `restricted` 안전 모드는 이러한 접근 방식을 실패 시 차단(fail-closed) 기본값으로 묶어 제공합니다. 분류기가 안전하다고 판정한 호출은 실행되고, 일치하지 않는 다른 모든 호출은 아무도 답하지 않을 확인 프롬프트로 넘어가는 대신 **바로 거부됩니다**. 작업에 실제로 필요한 범위로 한정한 허용 목록과 함께 사용하세요. 명시적인 `allow` 규칙이 여전히 모드보다 우선하므로, 분류기가 보증할 수 없더라도 작업에서 안전하다고 알려진 명령은 실행됩니다.

```yaml
# agent.yaml — the allow-list overrides restricted's deny for these calls
permissions:
  allow:
    - "shell:cmd=go test*"
    - "shell:cmd=go build*"
```

```bash
# Safe and allow-listed calls run; every other call is denied without prompting
$ docker agent run --exec --safety restricted agent.yaml --json "Fix the failing test"
```

허용 목록 자체와 마찬가지로 `restricted`는 보안 경계가 아니라 심층 방어입니다. 무인으로 실행되는 항목을 좁혀 주지만, 오작동하는 에이전트가 허용된 호출로 할 수 있는 일을 가두는 것은 `--sandbox`뿐입니다.

권한과 balanced/restricted 모드는 최소 권한 CI 자격 증명과 함께 사용하여 프롬프트 피로를 줄이고 명백한 사례를 잡아내는 수단으로 여기세요. CI 작업을 무인으로 실행해도 안전한 근거로 삼아서는 절대 안 됩니다. 그 목적에는 `--sandbox`를 사용하세요.

!!! warning "Warning"

    **`--sandbox` 없는 `--yolo`는 신뢰할 수 없는 무인 코드를 경계 없이 실행합니다**

    CI 작업은 폭주하거나 잘못 유도된 에이전트가 누군가 알아차리기 전에 가장 큰 피해를 입히는 바로 그 환경입니다. 잘못된 `shell` 호출이 실행되기 전에 잡아낼 사람이 키보드 앞에 없고, 앞서 설명했듯이 권한 허용 목록이나 셸 분류기가 모든 것을 잡아낼 것이라고 믿을 수도 없습니다. `--sandbox`를 추가할 수 없다면 무조건적인 `--yolo`보다 작업에 실제로 필요한 범위로 한정한 권한 허용 목록과 `--safety restricted`를 사용하고, 작업 자체가 침해되었다고 가정하고 에이전트 도구 세트의 자격 증명과 피해 범위를 계획하세요. 실제 허용/거부 목록 예시는 [`examples/permissions.yaml`](https://github.com/docker/docker-agent/blob/main/examples/permissions.yaml)을 참고하세요.

!!! note "Note"

    **워크트리도 보안 경계가 아닙니다**

    [`--worktree`](../../features/cli/index.md#docker-agent-run)는 에이전트가 수정하는 *브랜치와 체크아웃*을 격리합니다. 에이전트에 별도의 작업 디렉터리와 브랜치를 제공하므로 기본 체크아웃은 그대로 유지됩니다. 하지만 셸 도구 세트는 여전히 호스트에서 네이티브 프로세스로 실행되고, 워크트리는 저장소의 기반 객체 저장소를 다른 체크아웃과 공유합니다. 이는 체크아웃 격리일 뿐 보안 경계가 아닙니다. 보안 경계는 `--sandbox`만 제공합니다.

## CI에서 시크릿 제공하기

제공자 API 키나 MCP 토큰을 에이전트 구성 파일에 절대 넣지 마세요. CI 제공자의 시크릿 저장소에서 환경 변수로 주입하거나, 작업 시작 시 생성한 파일을 `--env-from-file`로 전달하세요. 지원되는 모든 방법은 [시크릿 관리](../secrets/index.md)를 참고하세요. Docker Compose 시크릿과 1Password 참조도 포함되어 있으며, 둘 다 CI 시크릿 저장소에 자연스럽게 대응합니다.

## 텔레메트리 비활성화하기

Docker Agent의 익명 사용 텔레메트리는 기본적으로 활성화되어 있습니다. CI에서는 끄고 싶을 수 있습니다.

```bash
$ TELEMETRY_ENABLED=false docker agent run --exec agent.yaml "..."
```

정확히 무엇이 수집되고 무엇이 수집되지 않는지는 [텔레메트리](../../configuration/telemetry/index.md)를 참고하세요.

## 예시: GitHub Actions

단순한 OCI 레지스트리 참조(`myorg/coder`)에는 직접 제어할 수 있는 로컬 구성이 없으므로, 보안에 민감한 CI 작업에서는 대신 작은 에이전트 구성을 체크인해야 합니다. 이 예시는 체크인된 리뷰 에이전트를 빌드 중인 저장소에 대해 비대화형으로 실행합니다.

```yaml
# .github/agents/review-agent.yaml
agents:
  root:
    model: anthropic/claude-sonnet-4-5
    description: Reviews the changes in a pull request for bugs and security issues
    instruction: Review the changes in this PR for bugs and security issues.
    toolsets:
      - type: shell
```

```yaml
# .github/workflows/agent-review.yml
name: Agent code review
on:
  pull_request:

permissions:
  contents: read

jobs:
  review:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          persist-credentials: false

      - name: Install docker-agent
        run: |
          curl -L "https://github.com/docker/docker-agent/releases/latest/download/docker-agent-linux-amd64" -o docker-agent
          chmod +x docker-agent
          sudo mv docker-agent /usr/local/bin/

      - name: Run the review agent
        env:
          ANTHROPIC_API_KEY: ${{ secrets.ANTHROPIC_API_KEY }}
          TELEMETRY_ENABLED: "false"
        run: |
          docker-agent run --exec --yolo .github/agents/review-agent.yaml --json \
            "Review the changes in this PR for bugs and security issues" \
            | tee agent-events.ndjson

      - name: Upload transcript
        if: always()
        uses: actions/upload-artifact@v4
        with:
          name: agent-events
          path: agent-events.ndjson
```

이 작업은 코드 리뷰에 필요할 수 있는 모든 `git`/`grep`/`cat` 호출을 허용 목록에 넣으려 하지 않고, 리뷰 에이전트가 수행하는 모든 셸 호출을 자동 승인합니다(`--yolo`). "이 diff를 리뷰하라"는 작업의 읽기 범위는 한정되어 있지 않으며, 고정된 패턴 목록은 [이전 절](#defense-in-depth-not-a-boundary-permissions-and-shell-command-matching)에서 의존하지 말라고 한 바로 그 셸 일치 경계에 해당하기 때문입니다. CI 환경에 `sbx`가 설치되고 구성되어 있다면(GitHub 호스팅 `ubuntu-latest`에는 기본 포함되지 않음) `--sandbox`를 추가하여 이 `--yolo`를 실제 격리 경계로 감싸세요.

```bash
$ docker-agent run --sandbox --exec --yolo .github/agents/review-agent.yaml --json "..."
```

`--sandbox`가 없으면 이 워크플로의 안전성은 대신 다음에 의존합니다. 최소 권한 시크릿(`ANTHROPIC_API_KEY`만 주입되며 저장소 쓰기 토큰은 없음), 최상위 `permissions: contents: read` 블록과 체크아웃 단계의 `persist-credentials: false`(이 둘을 함께 사용하면 작업이 쓰기 가능한 `GITHUB_TOKEN`을 보유하지 않고, `git`이 가져다 쓸 수 있도록 디스크에 저장하지도 않음), 그리고 작업이 끝나면 폐기되는 GitHub 호스팅 임시 러너에서 작업이 실행된다는 점입니다.

이 예시에는 이 가이드의 이전 버전에 있던 GitHub MCP 도구 세트(`docker:github-official`)가 빠져 있습니다. 해당 서버에는 이 워크플로가 제공하지 않는 `GITHUB_PERSONAL_ACCESS_TOKEN`이 필요합니다. 또한 위 도구 세트에는 `name:` 필드가 없어 도구가 `github_*` 형식의 한정된 이름이 아니라 원래 MCP 이름(`get_file_contents`, `search_code` 등)으로 노출되므로, 그 접두사를 기준으로 작성한 권한 패턴은 어차피 아무것도 일치하지 않습니다. 리뷰 에이전트에 GitHub API 접근이 필요하면 명시적인 `name: github`와 함께 도구 세트를 다시 추가하고, 저장소 시크릿의 `GITHUB_PERSONAL_ACCESS_TOKEN`을 `env:`로 연결하고, 실제로 노출되는 도구 이름을 기준으로 `permissions` 패턴을 작성하세요(`github_get_*`는 도구 세트에 해당 `name:`이 있어야만 동작합니다).

모델, 도구 세트, 제공자 시크릿은 사용 환경에 맞게 바꾸세요. 체크아웃하고, 바이너리를 설치하고, 체크인된 구성에 대해 `--exec`를 `--json`과 함께 실행하고, 대화 기록을 업로드하는 구조는 셸 단계를 실행할 수 있는 모든 CI 제공자에 일반적으로 적용됩니다.
