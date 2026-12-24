<!-- 원문: https://arize.com/docs/phoenix/integrations/coding-agents/cursor | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# Cursor

Cursor IDE와 CLI의 대화, 셸 명령, MCP 도구, 파일 작업을 Phoenix에서 추적합니다.

> 완전한 관측 가능성을 위해 Cursor IDE와 CLI의 대화, 셸 명령, MCP 도구, 파일 작업을 Phoenix에서 추적합니다.

[coding-harness-tracing](https://github.com/Arize-ai/coding-harness-tracing) 도구 모음으로 [Cursor](https://cursor.com/) 세션을 Phoenix에서 추적하세요. 각 대화는 세션이 되고 각 메시지 턴은 트레이스가 되며, 모델의 응답, 셸 명령, MCP 도구, 파일 편집이 중첩 스팬으로 캡처됩니다. 애플리케이션 코드를 변경할 필요가 없습니다. 도구 모음은 Cursor의 IDE 및 CLI 이벤트에 연결되어 [OpenInference](https://github.com/Arize-ai/openinference) 스팬을 Phoenix로 스트리밍합니다.

## Phoenix 시작하기

Phoenix를 시작하는 가장 빠른 방법은 [무료 Phoenix Cloud 계정](https://app.arize.com/auth/phoenix/signup?utm_source=phoenix-docs&utm_medium=web&utm_campaign=px-to-ax&utm_content=cursor)에 가입하는 것입니다. 원한다면 [터미널](../../self-hosting/deployment-options/terminal.md)에서 Phoenix를 실행하거나 [직접 호스팅](../../self-hosting.md)할 수도 있습니다.

Phoenix 인스턴스의 설정 페이지로 이동하여 **엔드포인트**와 **API 키**를 찾으세요. 셀프 호스팅 Phoenix의 기본값은 `http://localhost:6006`이며, API 키는 인증이 켜져 있을 때만 필요합니다.

## 설치

**curl 설치 프로그램**이 가장 간단합니다. Phoenix 자격 증명을 저장해 주는 짧은 마법사를 실행합니다. 체크아웃한 소스에서 설치 프로그램을 실행하고 싶다면 **로컬 클론**을 사용하세요.

### Curl 설치 프로그램(권장)

**macOS / Linux:**

```bash
curl -sSL https://raw.githubusercontent.com/Arize-ai/coding-harness-tracing/main/install.sh | bash -s -- cursor
```

**Windows(PowerShell):**

```powershell
iwr -useb https://raw.githubusercontent.com/Arize-ai/coding-harness-tracing/main/install.bat -OutFile $env:TEMP\install.bat
& $env:TEMP\install.bat cursor
```

### 로컬 클론

```bash
git clone https://github.com/Arize-ai/coding-harness-tracing.git
cd coding-harness-tracing
./install.sh cursor        # macOS / Linux
install.bat cursor         # Windows
```

설치 프로그램이 백엔드(**Phoenix**를 선택한 다음 엔드포인트와 선택 사항인 API 키를 입력하세요)와 프로젝트 이름을 묻고, 이를 `~/.arize/harness/config.json`에 쓰고, `~/.cursor/hooks.json`에 훅을 등록합니다. Cursor IDE와 Cursor CLI 세션 모두 같은 구성으로 계측됩니다.

## 설정

자격 증명은 `~/.arize/harness/config.json`에 있습니다. 환경 변수는 `config.json`의 값을 재정의하며, Cursor IDE와 Cursor CLI 세션에 적용되도록 셸 프로필에 설정할 수 있습니다.

```bash
export PHOENIX_ENDPOINT="http://localhost:6006"
export PHOENIX_API_KEY="<your-api-key>"   # optional, only if auth is enabled
export PHOENIX_PROJECT="cursor"
export ARIZE_TRACE_ENABLED="true"
```

Phoenix 백엔드에서는 `PHOENIX_PROJECT`(또는 `PHOENIX_PROJECT_NAME`)로 프로젝트 이름을 설정하세요. `ARIZE_PROJECT_NAME`은 Arize 전용이며 여기서는 무시됩니다. `ARIZE_TRACE_ENABLED`는 백엔드와 무관한 하네스 설정이며, 대상에 관계없이 `ARIZE_` 접두사를 유지합니다.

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
| `ARIZE_LOG_TOOL_CONTENT` | 도구 호출 출력 내용(셸 출력, MCP 결과, 파일 내용) |

## 관찰하기

추적을 켜면 Cursor 활동이 Phoenix로 스트리밍됩니다. 다음을 볼 수 있습니다.

- 각 Cursor 대화를 `conversation_id`로 묶는 **세션 그룹화**
- 각 메시지 턴을 `generation_id`로 구분하는 **턴 트레이스**
- 제출한 프롬프트의 **사용자 프롬프트 스팬**
- 모델 출력이 있는 **에이전트 응답 스팬**
- Cursor가 추론/사고 이벤트를 내보낼 때의 **에이전트 사고 스팬**
- 명령 입력과 명령 출력이 도구 스팬 하나로 합쳐진 **셸 스팬**
- 도구 입력과 결과가 있으며 이름이 `MCP: {tool}`인 **MCP 스팬**
- 탭 읽기와 편집을 포함한 파일 작업의 **파일 읽기 및 편집 스팬**

`PHOENIX_PROJECT`를 설정하지 않으면 기본 프로젝트 이름은 `cursor`입니다.

![턴이 함께 묶인 Cursor 대화의 Phoenix 세션 뷰. 각 턴의 토큰 수, 비용, 지연 시간과 선택한 턴의 입력 및 출력이 표시됨](../../../../phoenix/img/assets_images_coding-harnesses_cursor-session.png.webp)

*하나의 세션 뷰에 함께 묶인 Cursor 대화*

아무 턴 트레이스나 열어 모델 응답과 중첩된 셸, MCP, 파일 작업 스팬을 포함한 전체 스팬 트리를 살펴보세요.

![Cursor 턴의 트레이스 트리를 보여 주는 Phoenix 트레이스 뷰. 에이전트 응답과 중첩된 셸, MCP, 파일 작업 스팬이 있고, 스팬의 모델, 입력, 토큰 수, 비용, 지연 시간이 함께 표시됨](../../../../phoenix/img/assets_images_coding-harnesses_cursor-trace.png.webp)

*Cursor 턴의 상세 트레이스 뷰*

## 셸과 MCP 병합의 동작 방식

Cursor는 셸 명령과 MCP 도구에 대해 별도의 `before*` 및 `after*` 훅 이벤트를 내보냅니다. 훅은 `before` 이벤트의 작은 상태 항목을 디스크에 보관한 다음, 대응하는 `after` 이벤트에서 스팬 하나를 만듭니다. 그 결과 불완전한 스팬 두 개 대신 입력과 출력을 모두 담은 스팬 하나를 얻습니다.

`stop`이 발생하면 훅 핸들러가 해당 턴의 저장된 상태를 정리하므로 상태 디렉터리가 시간이 지나도 계속 커지지 않습니다.

## 레퍼런스

환경 변수, 기본 파일 경로, 문제 해결 단계의 전체 목록은 [Cursor 추적 README](https://github.com/Arize-ai/coding-harness-tracing/blob/main/tracing/cursor/README.md)를 참고하세요.

## 실패 시 허용 동작

추적 훅에서 오류가 발생해도 Cursor는 계속 실행됩니다. 훅 핸들러는 항상 Cursor가 기대하는 허용 응답을 반환하므로, 추적 실패가 편집기나 에이전트 워크플로를 막지 않습니다.

## 제거

```bash
curl -sSL https://raw.githubusercontent.com/Arize-ai/coding-harness-tracing/main/install.sh | bash -s -- uninstall cursor
```

## 자료

- **[Arize Coding Harness Tracing](https://github.com/Arize-ai/coding-harness-tracing)**

- **[OpenInference](https://github.com/Arize-ai/openinference)**

- **[Cursor](https://cursor.com/)**
