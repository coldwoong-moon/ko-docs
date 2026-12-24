<!-- 원문: https://arize.com/docs/phoenix/integrations/coding-agents/opencode | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# OpenCode

OpenCode 터미널 코딩 세션, 모델 호출, 도구 사용을 Phoenix에서 추적합니다.

> 완전한 관측 가능성을 위해 OpenCode 터미널 코딩 세션, 모델 호출, 도구 사용을 Phoenix로 추적합니다.

[coding-harness-tracing](https://github.com/Arize-ai/coding-harness-tracing) 도구 모음으로 [OpenCode](https://opencode.ai/) 세션을 Phoenix에서 추적하세요. 모든 턴은 트레이스로 나타나며, 모델 호출과 모든 도구 호출이 중첩 스팬으로 캡처되어 해당 세션으로 묶입니다. 애플리케이션 코드를 변경할 필요가 없습니다. 도구 모음은 프로세스 내 플러그인을 로드하고 [OpenInference](https://github.com/Arize-ai/openinference) 스팬을 Phoenix로 스트리밍합니다.

## Phoenix 시작하기

Phoenix를 시작하는 가장 빠른 방법은 [무료 Phoenix Cloud 계정](https://app.arize.com/auth/phoenix/signup?utm_source=phoenix-docs&utm_medium=web&utm_campaign=px-to-ax&utm_content=opencode)에 가입하는 것입니다. 원한다면 [터미널](../../self-hosting/deployment-options/terminal.md)에서 Phoenix를 실행하거나 [직접 호스팅](../../self-hosting.md)할 수도 있습니다.

Phoenix 인스턴스의 설정 페이지로 이동하여 **엔드포인트**와 **API 키**를 찾으세요. 셀프 호스팅 Phoenix의 기본값은 `http://localhost:6006`이며, API 키는 인증이 켜져 있을 때만 필요합니다.

## 설치

**curl 설치 프로그램**이 가장 간단합니다. Phoenix 자격 증명을 저장해 주는 짧은 마법사를 실행합니다. 체크아웃한 소스에서 설치 프로그램을 실행하고 싶다면 **로컬 클론**을 사용하세요.

### Curl 설치 프로그램(권장)

**macOS / Linux:**

```bash
curl -sSL https://raw.githubusercontent.com/Arize-ai/coding-harness-tracing/main/install.sh | bash -s -- opencode
```

**Windows(PowerShell):**

```powershell
iwr -useb https://raw.githubusercontent.com/Arize-ai/coding-harness-tracing/main/install.bat -OutFile $env:TEMP\install.bat
& $env:TEMP\install.bat opencode
```

### 로컬 클론

```bash
git clone https://github.com/Arize-ai/coding-harness-tracing.git
cd coding-harness-tracing
./install.sh opencode      # macOS / Linux
install.bat opencode       # Windows
```

설치 프로그램이 백엔드(**Phoenix**를 선택한 다음 엔드포인트와 선택 사항인 API 키를 입력하세요)와 프로젝트 이름을 묻고, 이를 `~/.arize/harness/config.json`에 쓰고, 추적 플러그인을 `~/.config/opencode/plugin/arize-tracing.ts`에 복사합니다. OpenCode는 `~/.config/opencode/` 아래의 `plugin/`과 `plugins/` 디렉터리 모두에서 플러그인을 자동으로 검색하므로 `opencode.json`을 편집할 필요가 없습니다.

## 설정

자격 증명은 `~/.arize/harness/config.json`에 있습니다. 환경 변수는 `config.json`의 값을 재정의하며, 모든 OpenCode 세션에 적용되도록 셸 프로필에 설정할 수 있습니다.

```bash
export PHOENIX_ENDPOINT="http://localhost:6006"
export PHOENIX_API_KEY="<your-api-key>"   # optional, only if auth is enabled
export PHOENIX_PROJECT="opencode"
export ARIZE_TRACE_ENABLED="true"
```

Phoenix 백엔드에서는 `PHOENIX_PROJECT`(또는 `PHOENIX_PROJECT_NAME`)로 프로젝트 이름을 설정하세요. `ARIZE_PROJECT_NAME`은 Arize 전용이며 여기서는 무시됩니다. `ARIZE_TRACE_ENABLED`는 백엔드와 무관한 하네스 설정이며, 대상에 관계없이 `ARIZE_` 접두사를 유지합니다.

!!! warning

    셸 환경에 `ARIZE_TRACE_ENABLED=false`가 설정되어 있으면(예: 다른 하네스의 구성에서 상속된 경우) 추적이 아무 알림 없이 꺼집니다. OpenCode를 시작하기 전에 `ARIZE_TRACE_ENABLED=true`를 설정하거나, 변수를 해제하여 기본값 `true`로 되돌리세요.

### 가리기 제어

각 `ARIZE_LOG_*` 플래그는 `"true"` 또는 `"false"`를 받으며 기본값은 `"true"`입니다. 범주별로 제외하려면 `"false"`로 설정하세요.

```bash
export ARIZE_LOG_PROMPTS="false"
export ARIZE_LOG_TOOL_DETAILS="false"
export ARIZE_LOG_TOOL_CONTENT="false"
```

| 플래그 | 가리는 내용 |
| :--- | :------ |
| `ARIZE_LOG_PROMPTS` | 사용자 프롬프트와 어시스턴트 응답 텍스트 |
| `ARIZE_LOG_TOOL_DETAILS` | 도구 이름과 인수 |
| `ARIZE_LOG_TOOL_CONTENT` | 도구 호출 출력 내용 |

## 관찰하기

추적을 켜면 OpenCode 활동이 Phoenix로 스트리밍됩니다. 각 턴(사용자 프롬프트 하나부터 어시스턴트의 응답까지)은 트레이스로 캡처됩니다.

## 추적의 동작 방식

OpenCode는 이 저장소의 다른 코딩 에이전트와 아키텍처가 다릅니다. 확장은 OpenCode의 Bun 런타임 안에서 [플러그인](https://opencode.ai/docs/plugins/)으로 로드되며, 이벤트별 하위 프로세스가 없습니다. 통합은 두 부분으로 구성됩니다.

1. `~/.config/opencode/plugin/arize-tracing.ts`에 있는 **TypeScript 플러그인 심**. `message.updated` 및 `session.idle` 이벤트를 수신하고, OpenCode SDK를 통해 신뢰할 수 있는 원본 세션 스냅샷을 가져와 조정기(reconciler)로 파이프합니다.
1. **Python 조정기**(`arize-hook-opencode`). 스냅샷을 순회하며 새로운 `Turn`, `LLM`, `TOOL` 스팬을 내보내고, 메시지 ID와 도구 호출 ID로 중복을 제거합니다. 스팬은 Phoenix로 직접 전송되므로 별도의 버퍼나 수집기 서비스가 필요하지 않습니다.

## 제한 사항

하위 에이전트와 `task` 세션은 독립적으로 추적됩니다. OpenCode의 내장 `task` 도구는 각각 자체 `sessionID`를 갖는 하위 에이전트를 생성합니다. v1에서 각 하위 에이전트 세션은 독립적인 트레이스를 만들며, 부모 세션의 트레이스에 다시 연결되지 않습니다.

## 레퍼런스

환경 변수, 기본 파일 경로, 문제 해결 단계의 전체 목록은 [OpenCode 추적 README](https://github.com/Arize-ai/coding-harness-tracing/blob/main/tracing/opencode/README.md)를 참고하세요.

## 제거

```bash
curl -sSL https://raw.githubusercontent.com/Arize-ai/coding-harness-tracing/main/install.sh | bash -s -- uninstall opencode
```

## 자료

- **[Arize Coding Harness Tracing](https://github.com/Arize-ai/coding-harness-tracing)**

- **[OpenInference](https://github.com/Arize-ai/openinference)**

- **[OpenCode](https://opencode.ai/)**
