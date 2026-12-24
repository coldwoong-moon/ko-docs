<!-- 원문: https://docs.docker.com/ai/docker-agent/features/code-mode/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 코드 모드

_도구를 하나씩 호출하는 대신, 에이전트가 한 턴에 여러 도구 호출을 조율하는 JavaScript를 작성하게 합니다._

## 코드 모드란

기본적으로 모델은 한 번에 도구 하나를 호출합니다. 도구 호출을 내보내고, 결과를 기다린 다음, 다음에 무엇을 호출할지 결정합니다. "열려 있는 모든 이슈를 나열하고, 각 이슈의 댓글을 가져온 다음, 요약해 줘"처럼 많은 도구 호출을 이어 붙이는 작업에서는 단계마다 모델 왕복이 한 번씩 필요하다는 뜻입니다.

**코드 모드**는 에이전트의 개별 도구를 JavaScript 스크립트를 실행하는 단일 도구 `run_tools_with_javascript`로 대체합니다. 래핑된 도구는 Promise를 반환하는 JavaScript 함수로 해당 스크립트에 노출되며, 일부 도구는 계속 직접 호출할 수 있습니다([제한 사항 및 보안 참고 사항](#limits--security-notes) 참고). 스크립트는 최상위 `await`를 지원합니다. 의존 관계가 있는 호출에는 `await`를 사용하고, 독립적인 호출을 병렬로 실행하려면 `Promise.all`을 사용하세요. 모델은 필요한 만큼 도구를 호출하고, 결과를 결합하고 필터링하여, 문자열 하나를 반환하는 스크립트를 작성합니다. 이 모든 작업이 한 번의 도구 호출로 이루어집니다.

## 코드 모드 활성화하기

에이전트에 `code_mode_tools: true`를 설정하세요.

```yaml
# examples/code_mode.yaml
agents:
  root:
    model: anthropic/claude-sonnet-4-5
    description: Demonstrates the use of Code Mode with tools
    instruction: Use your tool to help the user with their github requests.
    code_mode_tools: true
    commands:
      demo: How many issues in docker/docker-agent have a number that is prime?
    toolsets:
      - type: mcp
        ref: docker:github-official
```

에이전트에 구성된 모든 도구 세트(여기서는 GitHub MCP 서버)가 래핑됩니다. 모델은 더 이상 개별 GitHub 도구를 보지 않고 `run_tools_with_javascript`만 보며, 래핑된 각 도구는 그 설명 안에 TypeScript 인터페이스, 타입 별칭, 함수 선언으로 문서화됩니다.

개별 구성과 관계없이 실행에 포함된 모든 에이전트에 코드 모드를 강제하려면 `--code-mode-tools` CLI 플래그를 사용하세요(또는 `run`, `run --exec`, `serve api`, `serve mcp` 및 에이전트를 로드하는 다른 명령에서 받는 동등한 `--code-mode-tools` [런타임 구성 플래그](../cli/index.md#runtime-configuration-flags)를 사용하세요).

```bash
$ docker agent run agent.yaml --code-mode-tools
```

## 병렬 도구 호출

각 도구 호출은 즉시 시작되고 Promise를 반환합니다. 호출 결과를 사용하기 전에 await하거나, 독립적인 호출을 `Promise.all`로 묶으세요.

```javascript
const results = await Promise.all([
  SearchIssues({query: "repo:docker/docker-agent is:open is:issue"}),
  SearchIssues({query: "repo:docker/docker-agent is:open is:pr"}),
]);
return results.join("\n");
```

도구 설명에 나열된 함수 이름과 인수를 사용하세요. 도구 실패는 해당 Promise를 거부(reject)하며 `try`/`catch`나 `Promise.allSettled`로 처리할 수 있습니다. 처리되지 않은 거부는 응답에 도구 호출 기록을 포함합니다. 실행이 취소되지 않는 한, 시작된 모든 도구 호출이 끝난 후에 스크립트 응답이 반환됩니다. 병렬 호출 중 하나가 실패해도 다른 호출은 롤백되지 않습니다. 기존 스크립트는 도구 결과를 살펴보거나 결합하기 전에 await해야 합니다.

## 도구 호출 표시

두 터미널 UI 모두 구문 강조가 적용된 JavaScript 스크립트를 표시하고, 이어서 스크립트가 호출하는 개별 도구 호출을 표시합니다. 병렬 호출이 다른 순서로 끝나더라도 호출은 호출된 순서대로 유지됩니다. 각 내부 호출은 자체 실행 상태, 스트리밍된 출력(도구가 지원하는 경우), 결과 또는 오류를 표시합니다.

터미널 UI는 내부 도구 결과가 중복되지 않도록 외부 스크립트의 결과, `stdout`, `stderr`를 숨깁니다. 전체 스크립트 응답은 여전히 모델에 반환됩니다.

API 이벤트 소비자는 내부 호출에 대해 고유한 호출 ID와 내부 도구의 정의가 포함된 표준 `tool_call`, `tool_call_output`, `tool_call_response` 이벤트를 받습니다. 이 이벤트는 실시간 표시 전용입니다. 내부 호출은 모델 대화나 저장된 세션 기록에 별도의 메시지를 추가하지 않습니다. 추가 승인 프롬프트도 발생시키지 않습니다. [권한 및 도구 승인과의 상호 작용](#interaction-with-permissions-and-tool-approval)을 참고하세요.

## 도움이 되는 경우

코드 모드는 에이전트의 작업에 보통 **서로 이어진 많은 도구 호출**이 필요하고, 특히 그 사이에 조건부 로직이나 필터링이 있을 때 활성화할 가치가 있습니다. 예를 들어 큰 결과 집합을 페이지 단위로 넘기거나, 여러 API 호출을 상호 참조하거나, 큰 페이로드를 모델이 보기 전에 실제로 필요한 몇 개의 필드로 줄이는 경우입니다. 이런 작업은 각각 여러 번이 아니라 한 번의 모델 턴이 되므로, 도구 호출/응답 왕복에 드는 지연 시간과 토큰 사용량이 모두 줄어듭니다.

코드 모드는 직접 도구 호출을 대체하는 범용 수단이 아닙니다. 턴마다 독립적인 도구 호출을 한두 번 하는 것이 대부분인 에이전트에서는 실질적인 이점 없이 스크립트를 작성하고 추론하는 부담만 더합니다.

## 제한 사항 및 보안 참고 사항 {#limits--security-notes}

- **문자열 결과 하나.** 스크립트는 문자열을 반환해야 합니다. 예상대로 동작하지 않는 부분이 있으면 스크립트 안에서 `console.*`를 사용하여 디버그 정보를 출력하세요. 이 정보는 결과와 함께 `stdout`/`stderr`로 모델에 반환되지만 터미널 UI에는 표시되지 않습니다.
- **실패를 진단할 수 있습니다.** 스크립트가 예외를 던지거나 예기치 않게 반환하면, 응답에 실패 전에 수행한 도구 호출(이름, 인수, 결과 또는 오류)이 포함되므로 모델이 무슨 일이 있었는지 확인하고 다음 시도에서 스크립트를 조정할 수 있습니다.
- **모든 도구가 래핑되지는 않습니다.** `todo` 범주의 도구와 `random_int`, `get_datetime` 같은 반복 가능한 도구는 일반 도구로 계속 직접 호출할 수 있습니다. 반복 가능한 도구는 스크립트 안에서 사용할 수 없습니다. 이렇게 하면 실패했거나 관련 없는 스크립트까지 면제하지 않으면서, 성공한 호출은 중복 루프 면제를 유지합니다.
- **스크립트는 Node.js나 브라우저가 아니라 내장된 샌드박스 JS 엔진**([goja](https://github.com/dop251/goja))**에서 실행됩니다.** 주입된 도구 함수 외에는 파일 시스템, 네트워크, 프로세스에 접근할 수 없습니다.
- **부분 시작을 지원합니다.** 한 도구 세트가 초기화에 실패하더라도(예: 연결되지 않는 MCP 서버) 코드 모드는 성공적으로 로드된 도구 세트로 계속 사용할 수 있습니다. 실패한 도구 세트는 JavaScript 환경에서 제외되고 이후 턴에서 재시도됩니다. 경고는 실패가 처음 발생했을 때 한 번 표시되며, 실패가 지속되는 동안 이후 턴에서는 표시되지 않습니다. 도구 세트가 복구되면 해당 도구가 알림 없이 환경에 다시 나타납니다. 실패한 도구 세트의 원인이 재시도 가능한 경우(예: 속도 제한에 걸린 MCP 서버나 RAG 지식 베이스) 매 턴 재시도하는 대신 코드 모드 밖에서 사용하는 것과 같은 [백오프 게이트](../../tools/mcp/index.md#lifecycle-auto-restart-profiles)로 재시도 간격을 조절합니다.

## 권한 및 도구 승인과의 상호 작용

[권한](../../configuration/permissions/index.md)과 대화형 도구 호출 승인은 **모델이 요청한 도구 호출을 런타임이 디스패치할 때** 적용됩니다. 코드 모드가 활성화된 경우 여기에는 `run_tools_with_javascript`와 계속 직접 호출할 수 있는 도구가 포함됩니다. 스크립트가 해당 JavaScript 안에서 수행하는 개별 도구 호출은 직접 호출되며, 권한 검사나 승인 프롬프트를 다시 거치지 **않습니다**.

실제로 이는 `code_mode_tools`를 활성화하면 승인 단위가 "도구 호출마다 프롬프트 한 번"에서 "스크립트 전체에 프롬프트 한 번"으로 합쳐진다는 뜻입니다. 이 한 번의 승인은 스크립트의 도구 세트가 할 수 있는 모든 일을 승인하는 것으로 취급하세요.

!!! warning "Warning"

    **더 거친 승인 단위**

    `run_tools_with_javascript` 호출을 승인하면 내부에서 호출할 수 있는 모든 도구가 승인됩니다. 여기에는 원래라면 [권한](../../configuration/permissions/index.md)에 따라 별도의 `ask`가 필요하거나 `deny` 패턴으로 차단될 도구도 포함됩니다. 에이전트의 도구 세트에 파괴적인 항목이 있다면, 활성화하기 전에 코드 모드의 더 거친 단위가 해당 에이전트에 허용 가능한지 고려하세요. 코드 모드가 아닌 별도의 에이전트에 위임하는 것도 해결책이 아닙니다. `code_mode_tools`가 켜지면 [handoff](../../tools/handoff/index.md)와 [transfer_task](../../tools/transfer-task/index.md) 자체도 다른 도구처럼 래핑되지만, 코드 모드와 호환되는 핸들러가 없습니다. 모델의 스크립트가 이를 호출하려고 하면 `tool "handoff" is not available in code mode`를 받습니다. 이는 모델이 스크립트 안에서 위임하기로 *선택하는* 것만 막습니다. 에이전트에 구성된 `force_handoff` 대상은 코드 모드가 대체하는 도구 호출 디스패치 경로 밖에서 런타임이 적용하므로, 코드 모드와 관계없이 에이전트의 턴이 자연스럽게 끝난 후 여전히 결정론적으로 실행됩니다. 모델이 파괴적인 도구 세트를 가진 에이전트로 핸드오프하거나 작업을 이전해야 하는 에이전트에서는 `code_mode_tools`를 꺼 두세요.
