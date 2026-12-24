<!-- 원문: https://docs.docker.com/ai/docker-agent/features/a2a/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# A2A 프로토콜

_다른 에이전트 프레임워크와 상호 운용할 수 있도록 Google의 Agent-to-Agent(A2A) 프로토콜로 Docker Agent 에이전트를 노출합니다._

## 개요

`docker agent serve a2a` 명령은 [A2A 프로토콜](https://a2a-protocol.org/latest/)을 사용해 에이전트를 노출하는 A2A 서버를 시작합니다. 이를 통해 Docker Agent와 A2A를 지원하는 다른 에이전트 프레임워크가 통신할 수 있습니다.

!!! warning "Warning"

    **초기 지원**

    A2A 지원은 동작하지만 아직 발전하는 중입니다. 도구 호출, 아티팩트, 메모리 기능은 A2A 통합이 제한적입니다. 아래의 제한 사항을 참고하세요.

## 사용법

```bash
# Start A2A server for an agent
$ docker agent serve a2a ./agent.yaml

# Specify a custom address
$ docker agent serve a2a ./agent.yaml --listen 127.0.0.1:9000

# Use an agent from an OCI registry
$ docker agent serve a2a myorg/agent:tag
```

## 플래그

모든 플래그, 기본값, 공통 런타임 옵션은 [CLI 레퍼런스](../cli/index.md#docker-agent-serve-a2a)를 참고하세요.

## 인증과 네트워크 노출

루프백 리스너는 인증 없이 실행할 수 있습니다. 비루프백 리스너에는 `--insecure-no-auth`로 노출을 명시적으로 인정하지 않는 한 `--auth-token`이 필요합니다. 클라이언트는 에이전트 카드 검색과 JSON-RPC 호출 모두에 `Authorization: Bearer <token>`을 보내야 합니다. 브라우저 접근은 `--cors-origin`으로 구성합니다. 쉼표로 구분한 리터럴 출처나 `~`로 시작하는 정규 표현식을 받으며, 일치하는 출처에만 자격 증명을 허용합니다.

```bash
$ docker agent serve a2a ./agent.yaml --auth-token "$A2A_TOKEN" \
    --cors-origin http://localhost:3000
```

## 도구 안전과 마이그레이션

A2A 세션은 기본적으로 `restricted` 도구 안전 정책을 사용합니다. 우선순위는 `--safety` 플래그, 에이전트 YAML, 런타임 YAML 순입니다. YAML에서는 `strict`, `balanced`, `restricted`를 선택할 수 있습니다. `safety: autonomous`를 지정하면 시작이 중단되고 운영자에게 `--safety autonomous`를 사용하도록 안내합니다. 이 CLI 플래그가 자율적인 도구 실행을 의도적으로 선택하는 유일한 방법입니다.

기존 배포에서는 업그레이드하기 전에 정책을 명시적으로 선택해야 합니다. 마이그레이션 027은 기존 세션에 `run` 레이블을 지정하므로 `/invoke`로 재개할 수 없으며, 클라이언트는 새 A2A 컨텍스트를 시작해야 합니다. 다른 세션과 충돌하는 A2A 컨텍스트 ID는 그 세션을 변경하지 않고 거부됩니다.

마이그레이션 027 이전의 바이너리로 다운그레이드하면 세션 데이터베이스의 스키마가 더 최신이므로 실패합니다(`ErrNewerDatabase`). 이전 데이터베이스를 복원하거나 해당 마이그레이션이 포함된 바이너리를 사용하세요. 변경 사항을 되돌릴 때는 마이그레이션 카탈로그 항목을 제거하지 마세요.

## 대화 재개

같은 A2A 컨텍스트 ID로 호출하면 저장된 대화를 재개합니다. 재개한 실행마다 그 전에 Docker Agent가 선택된 에이전트의 `max_iterations`, `max_consecutive_tool_calls`, `max_old_tool_call_tokens`, `max_tool_result_tokens`를 다시 적용합니다. 이렇게 하면 저장되지 않는 제한이 복원되고, 오래된 세션 값이 아닌 현재 불러온 구성을 사용합니다. 0이나 음수 값은 문서화된 기본값/무제한 의미를 그대로 유지합니다.

재개하면 대화 기록, 제목, 작업 공간이 유지됩니다. 기존 안전 정책은 그대로 유지되거나 서버의 안전 상한에 맞게 강화되며, 절대 완화되지 않습니다.

## 기능

- **구성 가능한 리스너**: 기본적으로 `127.0.0.1:8082`에서 수신 대기하며, `--listen`으로 다른 주소나 포트를 선택할 수 있습니다
- **에이전트 카드**: 표준 A2A 에이전트 메타데이터를 제공합니다
- **전체 Docker Agent 기능**: 모든 도구, 모델, 게이트웨이 기능을 지원합니다
- **여러 출처**: 파일이나 OCI 레지스트리에서 에이전트를 불러옵니다

!!! tip "Tip"

    **함께 보기**

    대신 MCP로 에이전트를 노출하려면 [MCP 모드](../mcp-mode/index.md)를 참고하세요. stdio 기반 통합은 [ACP](../acp/index.md)를, HTTP API는 [API 서버](../api-server/index.md)를 참고하세요.

## 현재 제한 사항

- 도구 호출은 내부적으로 처리되며 별도의 A2A 이벤트로 노출되지 않습니다
- A2A 아티팩트 지원은 아직 통합되지 않았습니다
- A2A 메모리 기능은 아직 통합되지 않았습니다
- 멀티 에이전트(하위 에이전트) 시나리오에는 추가 작업이 필요합니다
