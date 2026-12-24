<!-- 원문: https://docs.langchain.com/langsmith/trace-with-vscode-copilot | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Visual Studio Code Copilot Chat 세션 추적하기

OpenTelemetry를 통해 VS Code Copilot Chat 에이전트 상호작용, LLM 호출, 도구 실행, 토큰 사용량을 LangSmith에 기록합니다.

[Visual Studio Code Copilot Chat](https://code.visualstudio.com/docs/copilot/overview)은 [OpenTelemetry](https://opentelemetry.io/)(OTel)로 트레이스를 내보낼 수 있습니다. LangSmith는 OTLP를 직접 수집하므로 Copilot Chat이 LangSmith를 가리키게 하면 에이전트 턴, 모델 메타데이터, 도구 호출, 토큰 사용량을 나머지 LLM 트레이스와 함께 살펴볼 수 있습니다.

이 가이드는 Copilot의 [Monitor agent usage with OpenTelemetry](https://code.visualstudio.com/docs/copilot/guides/monitoring-agents) 참고 문서를 기반으로 합니다.

!!! note

    트레이스를 보내기 전에 [에이전트를 한 번 만드세요](create-an-agent.md). [에이전트 주소 지정](log-traces-to-agent.md)을 사용해 식별자와 환경을 선택하세요. 통합에 `project_name`이 필요하면 선택한 환경의 [`tracer_session_name`](create-an-agent.md#use-an-environment-project)을 사용하세요.

## 사전 준비 사항

추적을 설정하기 전에 다음을 준비하세요.

- GitHub Copilot Chat이 설치되고 로그인된 최신 버전의 [Visual Studio Code](https://code.visualstudio.com/).
- [LangSmith API 키](create-account-api-key.md).

## 하네스 선택하기

[VS Code 1.143](https://code.visualstudio.com/updates/v1_143)부터 Copilot은 기본적으로 새로운 Copilot 하네스에서 실행되며, 하네스 선택기에서 이전의 Local 하네스로 다시 전환할 수 있습니다. 각 하네스는 자체 엔드포인트와 설정을 사용합니다. VS Code는 Local 하네스를 사용 중단했으며 2027년 2월에 제거할 예정입니다. [Local에서 Copilot으로 이전하기](https://code.visualstudio.com/docs/agents/run/move-to-copilot)를 참고하세요.

## 추적 설정하기

`COPILOT_OTEL_ENABLED`, `OTEL_EXPORTER_OTLP_ENDPOINT`, `github.copilot.chat.otel.enabled` 설정(Local 하네스) 중 하나라도 설정되면 Copilot Chat은 OTel 내보내기를 활성화합니다. Copilot Chat 트레이스를 LangSmith로 보내는 가장 간단한 방법은 VS Code를 실행하기 전에 다음 환경 변수를 내보내는 것입니다.

```bash
export COPILOT_OTEL_ENABLED=true
export COPILOT_OTEL_PROTOCOL=http
export COPILOT_OTEL_ENDPOINT=https://api.smith.langchain.com/otel/v1/traces
export COPILOT_OTEL_CAPTURE_CONTENT=true
export OTEL_INSTRUMENTATION_GENAI_CAPTURE_MESSAGE_CONTENT=true
export OTEL_EXPORTER_OTLP_HEADERS="x-api-key=<your_langsmith_api_key>,Langsmith-Agent-Id=<your-agent-id>,Langsmith-Agent-Environment=production"
```

| 변수 | 설명 |
| --- | --- |
| `COPILOT_OTEL_ENABLED` | Copilot Chat OTel 내보내기를 활성화하려면 `true`로 설정합니다. |
| `COPILOT_OTEL_PROTOCOL` | OTLP 프로토콜. LangSmith의 HTTP OTLP 수집 엔드포인트를 대상으로 하려면 `http`를 사용합니다. |
| `COPILOT_OTEL_ENDPOINT` | LangSmith OTLP 엔드포인트. Local 하네스에서는 `OTEL_EXPORTER_OTLP_ENDPOINT`보다 우선하고, Copilot 하네스에서는 그 변수가 설정되지 않은 경우에만 사용됩니다. |
| `COPILOT_OTEL_CAPTURE_CONTENT` | Local 하네스에서 전체 프롬프트, 응답, 도구 인수, 도구 결과를 스팬에 기록합니다. 기본적으로 꺼져 있습니다. |
| `OTEL_INSTRUMENTATION_GENAI_CAPTURE_MESSAGE_CONTENT` | Copilot 하네스를 위한 동일한 내용 기록 설정. 기본적으로 꺼져 있습니다. |
| `OTEL_EXPORTER_OTLP_HEADERS` | OTLP 내보내기의 인증 헤더. 등록된 [에이전트와 환경](log-traces-to-agent.md)으로 트레이스를 라우팅하려면 `x-api-key=<your_langsmith_api_key>`와 `Langsmith-Agent-Id=<your-agent-id>,Langsmith-Agent-Environment=production`을 사용합니다. |

이 엔드포인트는 URL을 적힌 그대로 사용해 보내는 Copilot 하네스용입니다. Local 하네스는 `/v1/traces`를 스스로 추가하므로 그 경우에는 대신 `https://api.smith.langchain.com/otel`을 사용하세요.

VS Code가 이 환경 변수를 상속해야 하므로, 편집기를 시작하기 전에 VS Code를 실행하는 셸 세션에서 내보내세요(예: `~/.zshrc`, `~/.bashrc`, 셸 프로필에 추가).

엔드포인트를 LangSmith API URL(`LANGSMITH_ENDPOINT`)에 Local 하네스에서는 `/otel`을, Copilot 하네스에서는 `/otel/v1/traces`를 붙인 값으로 설정하세요. 배포 유형별 URL은 [OTLP 엔드포인트 찾기](trace-with-opentelemetry.md#find-your-otlp-endpoint)를 참고하세요.

!!! warning

    내용 기록은 프롬프트와 응답의 전체 내용, 시스템 프롬프트, 도구 스키마, 도구 인수, 도구 결과를 기록합니다. 소스 코드, 파일 내용, 사용자 프롬프트를 기록해도 되는 신뢰할 수 있는 환경에서만 활성화하세요.

### 대안: VS Code 설정

환경 변수를 설정하고 싶지 않다면 대신 VS Code 설정에서 OTel을 활성화할 수 있습니다. **Settings**(`⌘,` / `Ctrl+,`)를 열고 `copilot otel`을 검색해 Local 하네스에 대해 다음을 구성하세요.

```json
{
  "github.copilot.chat.otel.enabled": true,
  "github.copilot.chat.otel.exporterType": "otlp-http",
  "github.copilot.chat.otel.otlpEndpoint": "https://api.smith.langchain.com/otel",
  "github.copilot.chat.otel.captureContent": true
}
```

Copilot 하네스는 대신 자체 설정인 `chat.agentHost.otel.enabled`, `chat.agentHost.otel.otlpEndpoint`(`https://api.smith.langchain.com/otel/v1/traces`로 설정), `chat.agentHost.otel.captureContent`를 읽습니다. 이 설정은 VS Code의 [Agent Host OTel 참고 문서](https://github.com/microsoft/vscode/blob/main/src/vs/platform/agentHost/OTEL.md)에 나와 있습니다.

인증 헤더는 여전히 `OTEL_EXPORTER_OTLP_HEADERS` 환경 변수로 제공해야 합니다. VS Code 설정에는 헤더 필드가 없습니다. Local 하네스에서는 둘 다 설정된 경우 환경 변수가 VS Code 설정보다 우선하기도 합니다.

## LangSmith에서 트레이스 보기

Copilot Chat 세션을 시작하고 요청을 보냅니다. [LangSmith](https://smith.langchain.com)에서 에이전트와 환경을 선택한 다음 **Tracing**을 엽니다. 각 에이전트 상호작용은 [OTel GenAI 시맨틱 규칙](https://github.com/open-telemetry/semantic-conventions/blob/main/docs/gen-ai/)을 따르는 계층적 스팬 트리를 생성합니다.

- `invoke_agent` 스팬은 에이전트 이름, 대화 ID, 턴 수, 총 토큰 사용량을 포함해 전체 에이전트 오케스트레이션을 감쌉니다.
- `chat` 스팬은 모델, 토큰 수, 응답 시간, 종료 이유와 함께 개별 LLM API 호출을 기록합니다.
- `execute_tool` 스팬은 도구 이름, 유형, 소요 시간, 성공 상태와 함께 도구 호출을 기록합니다.

에이전트가 하위 에이전트를 호출하면 Copilot Chat이 트레이스 컨텍스트를 자동으로 전파하므로, LangSmith에서 하위 에이전트의 `invoke_agent` 스팬이 부모의 `execute_tool` 스팬의 자식으로 나타납니다.

### 트레이스 메타데이터

LangSmith는 Claude Code, Codex, Cursor 플러그인이 보내는 것과 같은 [코딩 에이전트 메타데이터](coding-agent-metadata-contract.md)를 추가하므로 Copilot 트레이스도 같은 필터와 차트에서 동작합니다. 각 대화는 하나의 스레드로 그룹화되고 `ls_integration`은 `copilot`으로 설정됩니다.

최상위 실행에는 열린 폴더의 브랜치와 커밋이 포함되며, 원격이 있으면 저장소 세부 정보도 포함됩니다. 이를 위해 따로 켤 것은 없습니다.

## 문제 해결

- **LangSmith에 트레이스가 나타나지 않음.** `COPILOT_OTEL_ENABLED=true`인지, 변수를 내보낸 셸에서 VS Code를 실행했는지 확인합니다. `OTEL_EXPORTER_OTLP_HEADERS`에 `x-api-key=<your_langsmith_api_key>`가 포함되어 있고 API 키가 추적하려는 워크스페이스에 속하는지 확인합니다. 환경 변수를 변경한 뒤에는 VS Code를 다시 시작하세요.
- **트레이스가 잘못된 환경에 들어감.** `OTEL_EXPORTER_OTLP_HEADERS`에 `Langsmith-Agent-Id=<your-agent-id>,Langsmith-Agent-Environment=production`을 설정합니다. 등록된 에이전트 ID와 의도한 환경을 사용하세요. 에이전트 헤더를 사용할 때는 `Langsmith-Project`를 제거하세요.
- **Copilot 하네스에서 트레이스가 없음.** Copilot 하네스는 경로를 스스로 추가하지 않으므로 엔드포인트가 `/otel/v1/traces`로 끝나야 합니다.
- **프롬프트와 응답이 누락됨.** 내용 기록은 명시적으로 켜야 합니다. Local 하네스에서는 `COPILOT_OTEL_CAPTURE_CONTENT=true`를 설정하고(또는 `github.copilot.chat.otel.captureContent`를 활성화하고), Copilot 하네스에서는 `OTEL_INSTRUMENTATION_GENAI_CAPTURE_MESSAGE_CONTENT=true`를 설정하세요(또는 `chat.agentHost.otel.captureContent`를 활성화하세요).

## 관련 자료

- [VS Code Copilot: OpenTelemetry로 에이전트 사용량 모니터링하기](https://code.visualstudio.com/docs/copilot/guides/monitoring-agents)
- [OpenTelemetry로 추적하기](trace-with-opentelemetry.md)
- [레거시 통합 구성하기](create-an-agent.md#use-an-environment-project)
