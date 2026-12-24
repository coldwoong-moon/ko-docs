<!-- 원문: https://arize.com/docs/phoenix/integrations/coding-agents/claude-code | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# Claude Code

Claude Code CLI와 Agent SDK의 세션, 도구 사용, 토큰 비용을 Phoenix에서 추적합니다.

> 완전한 관측 가능성을 위해 Claude Code CLI 세션, 도구 사용, 토큰 비용을 Phoenix로 추적합니다.

[coding-harness-tracing](https://github.com/Arize-ai/coding-harness-tracing) 플러그인으로 [Claude Code](https://code.claude.com/docs/en/overview) 세션을 Phoenix에서 추적하세요. 모든 턴은 모델 호출, 실행한 각 도구, 토큰 비용이 담긴 트레이스로 나타나며 해당 세션으로 묶입니다. 애플리케이션 코드를 변경할 필요가 없습니다. 플러그인은 Claude Code의 수명 주기 이벤트에 연결되어 [OpenInference](https://github.com/Arize-ai/openinference) 스팬을 Phoenix로 스트리밍합니다. Claude Code CLI와 Claude Agent SDK 모두에서 동작합니다.

![Claude Code 턴의 Phoenix 트레이스 뷰: 스팬 트리에 Bash와 Read 도구 스팬이 중첩된 순차적 claude-opus-5 LLM 호출 8개가 나열되고, 턴의 상태, 총비용, 지연 시간과 상세 패널의 프롬프트 및 응답이 함께 표시됨](../../../../phoenix/img/phoenix_assets_images_claude_code.png.webp)

*Phoenix의 Claude Code 턴 하나. 모든 모델 호출과 도구 호출이 트레이스 하나에 있습니다*

!!! note

    **플러그인을 통해 Claude Code(또는 Agent SDK) *세션*을 추적하려면 이것을 사용하세요. 설정 파일로 켜며 코드 안에 계측기가 필요하지 않습니다.** 반대로 Claude Agent SDK로 **애플리케이션을 만들고** 있고 앱 코드에서 표준 OpenInference 에이전트, 도구, LLM 스팬을 원한다면 대신 [Claude Agent SDK](../agent-frameworks/claude-agent-sdk.md) 계측기를 사용하세요.

## Phoenix 시작하기

[터미널](../../self-hosting/deployment-options/terminal.md)에서 Phoenix를 실행하거나 [직접 호스팅](../../self-hosting.md)하세요.

Phoenix 인스턴스의 설정 페이지로 이동하여 **엔드포인트**와 **API 키**를 찾으세요. 셀프 호스팅 Phoenix의 기본값은 `http://localhost:6006`이며, API 키는 인증이 켜져 있을 때만 필요합니다.

## 설치

작업 방식에 맞는 것을 고르세요. **curl 설치 프로그램**이 가장 간단합니다. Phoenix 자격 증명을 저장해 주는 짧은 마법사를 실행합니다. 이미 Claude Code 플러그인을 관리하고 있다면 **마켓플레이스 플러그인**을, 소스를 가까이에 두고 싶다면 **로컬 클론**을 사용하세요.

### Claude Code 마켓플레이스

```bash
claude plugin marketplace add Arize-ai/coding-harness-tracing
claude plugin install claude-code-tracing@coding-harness-tracing
```

마켓플레이스 방식은 훅을 등록하지만 대화형 마법사를 건너뛰므로, 백엔드 자격 증명과 내용 로깅 기본 설정을 `~/.claude/settings.json`의 `env` 아래에 직접 설정해야 합니다([설정](#configuration) 참고).

### Curl 설치 프로그램(권장)

**macOS / Linux:**

```bash
curl -sSL https://raw.githubusercontent.com/Arize-ai/coding-harness-tracing/main/install.sh | bash -s -- claude
```

**Windows(PowerShell):**

```powershell
iwr -useb https://raw.githubusercontent.com/Arize-ai/coding-harness-tracing/main/install.bat -OutFile $env:TEMP\install.bat
& $env:TEMP\install.bat claude
```

설치 프로그램이 백엔드(**Phoenix**를 선택한 다음 엔드포인트와 선택 사항인 API 키를 입력하세요)와 프로젝트 이름을 묻고, 이를 `~/.arize/harness/config.json`에 쓰고, `~/.claude/settings.json`에 훅을 등록합니다.

### 로컬 클론

```bash
git clone https://github.com/Arize-ai/coding-harness-tracing.git
cd coding-harness-tracing
./install.sh claude        # macOS / Linux
install.bat claude         # Windows
```

## 설정

curl 설치 프로그램과 로컬 설치 프로그램은 자격 증명을 `~/.arize/harness/config.json`에 씁니다. `~/.claude/settings.json`의 환경 변수가 우선하며, 마켓플레이스 설치 방식에서는 반드시 필요합니다.

```json
{
  "env": {
    "PHOENIX_ENDPOINT": "http://localhost:6006",
    "PHOENIX_API_KEY": "<your-api-key>",
    "PHOENIX_PROJECT": "claude-code",
    "ARIZE_TRACE_ENABLED": "true"
  }
}
```

`PHOENIX_API_KEY`는 선택 사항입니다. Phoenix 인스턴스에 인증이 없으면 생략하세요. Phoenix 백엔드에서는 `PHOENIX_PROJECT`(또는 `PHOENIX_PROJECT_NAME`)로 프로젝트 이름을 설정하세요. `ARIZE_PROJECT_NAME`은 Arize 전용이며 여기서는 무시됩니다. `ARIZE_TRACE_ENABLED`는 백엔드와 무관한 하네스 설정이며, 대상에 관계없이 `ARIZE_` 접두사를 유지합니다.

### 가리기 제어

각 `ARIZE_LOG_*` 플래그는 `"true"` 또는 `"false"`를 받으며 기본값은 `"true"`입니다. 범주별로 제외하려면 `"false"`로 설정하세요.

```json
{
  "env": {
    "ARIZE_LOG_PROMPTS": "false",
    "ARIZE_LOG_TOOL_DETAILS": "false",
    "ARIZE_LOG_TOOL_CONTENT": "false"
  }
}
```

| 플래그 | 가리는 내용 |
| :--- | :------ |
| `ARIZE_LOG_PROMPTS` | 사용자 프롬프트와 어시스턴트 응답 텍스트 |
| `ARIZE_LOG_TOOL_DETAILS` | 도구 이름과 인수 |
| `ARIZE_LOG_TOOL_CONTENT` | 도구 호출 출력 내용 |

## 관찰하기

이제 추적이 설정되었으므로 모든 Claude Code 세션이 관측과 평가를 위해 Phoenix 인스턴스로 스트리밍됩니다. 다음을 볼 수 있습니다.

- **턴 트레이스**: 각 대화 턴(사용자 프롬프트 → 어시스턴트 응답)
- **LLM 스팬**: 모델 정보와 토큰 수가 포함된 Claude의 응답
- **도구 스팬**: 입력, 출력, 소요 시간이 포함된 각 도구 호출의 중첩 스팬
- **하위 에이전트 스팬**: Claude가 생성한 모든 하위 에이전트의 활동
- **세션 그룹화**: 같은 세션의 모든 턴이 `session_id`로 묶임

[동영상](https://storage.googleapis.com/arize-assets/phoenix/assets/videos/claude_code_tracing.mp4)

*Phoenix에서 Claude Code 턴을 훑어보고 한 턴의 스팬 트리를 자세히 살펴보기*

모든 턴은 별도의 트레이스로 프로젝트에 들어오며, 턴을 시작한 프롬프트가 `input` 열에 표시됩니다. 따라서 작업 세션을 위에서 아래로 훑어본 다음, 아무 턴이나 열어 정확히 어떤 도구가 실행되었고 비용이 얼마였는지 볼 수 있습니다.

![두 개의 턴이 함께 묶인 Claude Code 세션의 Phoenix 세션 뷰. 각 턴의 토큰 수, 비용, 지연 시간과 선택한 턴의 입력 및 출력이 표시됨](../../../../phoenix/img/assets_images_coding-harnesses_claude-code-session.png.webp)

*하나의 세션 뷰에 함께 묶인 Claude Code 턴*

하위 에이전트는 자신을 생성한 턴 안에 중첩되므로, `Task` 위임은 해당 하위 에이전트가 실행한 도구와 소비한 토큰이 담긴 별도의 하위 트리로 나타납니다.

![Claude Code 턴의 트레이스 트리를 보여 주는 Phoenix 트레이스 뷰. 중첩된 하위 에이전트 스팬과 Glob, Grep, Read, Edit 도구 스팬이 있는 LLM 스팬과 함께 스팬의 모델(claude-opus-4-8), 입력, 토큰 수, 비용, 지연 시간이 표시됨](../../../../phoenix/img/assets_images_coding-harnesses_claude-code-trace.png.webp)

*Claude Code 턴 안에 중첩된 하위 에이전트 활동*

## Agent SDK 설정

추적 플러그인은 Python과 TypeScript의 [Claude Agent SDK](https://platform.claude.com/docs/en/agent-sdk/overview)에서도 동작합니다. SDK는 플러그인을 로컬에서 로드하므로 마켓플레이스 설치가 필요하지 않습니다. 하지만 SDK 세션이 시작되기 전에 애플리케이션 코드에서 설정해야 하므로 에이전트가 런타임에 구성할 수는 없습니다.

!!! warning

    Python에서는 `ClaudeSDKClient`를 사용해야 합니다. 독립형 `query()` 함수는 훅을 지원하지 않으므로 이 함수로는 추적이 동작하지 않습니다. TypeScript SDK에는 `ClaudeSDKClient`가 없으며, `query()` 함수가 플러그인의 훅을 로드합니다.

### 1. 플러그인 찾기

플러그인 경로는 하네스를 설치한 방법에 따라 다릅니다.

- **Claude Code CLI 마켓플레이스로 설치한 경우:** 플러그인은 `~/.claude/plugins/cache/coding-harness-tracing/claude-code-tracing/<version>/` 아래에 캐시되며, `<version>`은 설치된 플러그인 버전(예: `1.0.3`)과 일치합니다.
- **curl 또는 로컬 설치 프로그램으로 설치한 경우:** 플러그인은 `~/.arize/harness/tracing/claude_code`에 있습니다.
- **설치하지 않은 경우:** 저장소를 프로젝트에 복제하세요. 플러그인 경로는 `./coding-harness-tracing/claude-code-tracing`입니다.

    ```bash
    git clone https://github.com/Arize-ai/coding-harness-tracing.git
    ```

### 2. 설정 파일 만들기

SDK는 셸 환경을 상속하지 않는 Claude Code 하위 프로세스를 생성하므로, 추적 환경 변수는 `ClaudeAgentOptions`에서 참조하는 설정 파일을 통해 전달해야 합니다.

```json
{
  "env": {
    "ARIZE_TRACE_ENABLED": "true",
    "PHOENIX_ENDPOINT": "http://localhost:6006",
    "PHOENIX_API_KEY": "<your-api-key>",
    "PHOENIX_PROJECT": "claude-code"
  }
}
```

[설정](#configuration)에 있는 것과 같은 `ARIZE_LOG_*` 가리기 플래그가 여기에도 적용됩니다.

### 3. 앱에 플러그인 연결하기

플러그인 경로와 설정 파일을 SDK에 전달하세요. `CLAUDE_CODE_TRACING_PLUGIN_PATH`와 `CLAUDE_CODE_SETTINGS_PATH`를 설정하면 예제가 두 경로를 여기에서 읽습니다.

=== "Python"

    ```bash
    pip install claude-agent-sdk
    ```

    옵션을 `ClaudeSDKClient`에 전달하세요.

    ```python
    import asyncio
    import os

    from claude_agent_sdk import ClaudeAgentOptions, ClaudeSDKClient

    PLUGIN_PATH = os.environ.get(
        "CLAUDE_CODE_TRACING_PLUGIN_PATH",
        "./coding-harness-tracing/claude-code-tracing",  # or your install path
    )
    SETTINGS_PATH = os.environ.get("CLAUDE_CODE_SETTINGS_PATH", "./settings.local.json")

    options = ClaudeAgentOptions(
        plugins=[{"type": "local", "path": PLUGIN_PATH}],
        settings=SETTINGS_PATH,
    )

    async def main() -> None:
        async with ClaudeSDKClient(options=options) as client:
            await client.query("Your prompt here")
            async for message in client.receive_response():
                print(message)

    asyncio.run(main())
    ```

    curl 또는 로컬 설치 프로그램으로 설치했다면, 하네스에는 미리 구성된 `ClaudeAgentOptions`를 반환하는 Python 편의 헬퍼가 포함되어 있습니다(플러그인 경로와, 사용자 수준 Claude 설정이 적용되도록 하는 `setting_sources=["user"]`).

    ```python
    import asyncio

    from claude_agent_sdk import ClaudeSDKClient
    from tracing.claude_code.agent_sdk import claude_options

    async def main() -> None:
        async with ClaudeSDKClient(options=claude_options()) as client:
            await client.query("Your prompt here")
            async for message in client.receive_response():
                print(message)

    asyncio.run(main())
    ```

### 검증

데이터를 보내지 않고 훅이 실행되는지 확인하려면 설정 파일에 `"ARIZE_DRY_RUN": "true"`를 추가하고, `~/.arize/harness/logs/claude-code.log`를 tail로 지켜보며 활동을 확인하세요.

### 훅 지원 수준

| SDK | 지원 범위 |
| :-- | :------- |
| **TypeScript** | 완전히 동일합니다. `SessionStart`, `Notification`, `PermissionRequest`, `SessionEnd`를 포함한 16개 훅이 모두 실행됩니다. |
| **Python** | `SessionStart`, `SessionEnd`, `Notification`, `PermissionRequest`를 사용할 수 없습니다. 세션 상태는 첫 `UserPromptSubmit`에서 지연 초기화되며, 핵심 추적(LLM, 도구, 하위 에이전트 스팬)은 그대로 온전히 동작합니다. |

## 레퍼런스

환경 변수, 기본 파일 경로, 문제 해결 단계의 전체 목록은 [Claude Code 추적 README](https://github.com/Arize-ai/coding-harness-tracing/blob/main/tracing/claude_code/README.md)를 참고하세요.

## 제거

**마켓플레이스 설치:**

```bash
claude plugin uninstall claude-code-tracing@coding-harness-tracing
claude plugin marketplace remove Arize-ai/coding-harness-tracing
```

**Curl 또는 로컬 설치:**

```bash
curl -sSL https://raw.githubusercontent.com/Arize-ai/coding-harness-tracing/main/install.sh | bash -s -- uninstall claude
```

## 자료

- **[Arize Coding Harness Tracing](https://github.com/Arize-ai/coding-harness-tracing)**

- **[OpenInference](https://github.com/Arize-ai/openinference)**

- **[Claude Code 문서](https://code.claude.com/docs/en/overview)**

- **[Claude Code 플러그인](https://code.claude.com/docs/en/plugins)**
