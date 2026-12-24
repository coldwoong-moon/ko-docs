<!-- 원문: https://arize.com/docs/phoenix/integrations/coding-agents/devin | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# Devin

Devin CLI의 상호작용, 생성별 모델 호출, 토큰 사용량, 도구 호출을 Phoenix에서 추적합니다.

> 완전한 관측 가능성을 위해 Devin CLI의 상호작용, 모델 호출, 토큰 사용량, 도구 호출을 Phoenix에서 추적합니다.

[Devin](https://devin.ai/)은 Cognition의 자율 소프트웨어 엔지니어입니다. [coding-harness-tracing](https://github.com/Arize-ai/coding-harness-tracing) 도구 모음은 Devin CLI를 계측하고 [OpenInference](https://github.com/Arize-ai/openinference) 스팬을 Phoenix로 스트리밍합니다. 각 에이전트 상호작용은 자체 트레이스를 내보냅니다. 트레이스에는 루트 에이전트 스팬, 실제 토큰 수가 있는 생성별 LLM 스팬, 도구 호출에 대한 도구 스팬이 있습니다.

Devin의 훅 페이로드는 내용이 적어 세션 ID도 토큰이나 모델 데이터도 담지 않습니다. 그래서 풍부한 내용은 대신 Devin의 라이브 SQLite 세션 데이터베이스에서 읽습니다. 하네스는 **각** 에이전트 응답이 끝날 때 실행되는 `Stop` 훅을 등록합니다. 이 훅은 세션을 확인하고, 마지막으로 내보낸 이후 나타난 생성을 읽고, 해당 상호작용에 대한 독립된 트레이스 하나를 내보냅니다. 따라서 트레이스는 세션이 종료된 후에만이 아니라 각 상호작용이 끝날 때마다 나타납니다. 중단된 마지막 턴을 최종 플러시하기 위한 `SessionEnd` 훅도 등록됩니다.

## Phoenix 시작하기

Phoenix를 시작하는 가장 빠른 방법은 [무료 Phoenix Cloud 계정](https://app.arize.com/auth/phoenix/signup?utm_source=phoenix-docs&utm_medium=web&utm_campaign=px-to-ax&utm_content=devin)에 가입하는 것입니다. 원한다면 [터미널](../../self-hosting/deployment-options/terminal.md)에서 Phoenix를 실행하거나 [직접 호스팅](../../self-hosting.md)할 수도 있습니다.

Phoenix 인스턴스의 설정 페이지로 이동하여 **엔드포인트**와 **API 키**를 찾으세요. 셀프 호스팅 Phoenix의 기본값은 `http://localhost:6006`이며, API 키는 인증이 켜져 있을 때만 필요합니다.

## 설치

**curl 설치 프로그램**이 가장 간단합니다. Phoenix 자격 증명을 저장해 주는 짧은 마법사를 실행합니다. 체크아웃한 소스에서 설치 프로그램을 실행하고 싶다면 **로컬 클론**을 사용하세요.

### Curl 설치 프로그램(권장)

**macOS / Linux:**

```bash
curl -sSL https://raw.githubusercontent.com/Arize-ai/coding-harness-tracing/main/install.sh | bash -s -- devin
```

**Windows(PowerShell):**

```powershell
iwr -useb https://raw.githubusercontent.com/Arize-ai/coding-harness-tracing/main/install.bat -OutFile $env:TEMP\install.bat
& $env:TEMP\install.bat devin
```

### 로컬 클론

```bash
git clone https://github.com/Arize-ai/coding-harness-tracing.git
cd coding-harness-tracing
./install.sh devin         # macOS / Linux
install.bat devin          # Windows
```

설치 프로그램이 백엔드(**Phoenix**를 선택한 다음 엔드포인트와 선택 사항인 API 키를 입력하세요)와 프로젝트 이름을 묻습니다. 자격 증명을 `~/.arize/harness/config.json`에 쓰고, Devin 사용자 구성의 최상위 `hooks` 키 아래에 `Stop` 및 `SessionEnd` 명령 훅을 등록합니다. 이 구성은 macOS와 Linux에서는 `~/.config/devin/config.json`, Windows에서는 `%APPDATA%\devin\config.json`입니다.

!!! warning

    Devin은 구성 파일에 주석을 허용합니다. 설치 프로그램은 주석을 읽을 수 있지만 파일을 일반 JSON으로 다시 쓰므로, 수정해야 하는 구성의 주석은 보존되지 않습니다. 파싱할 수 없는 구성은 그대로 두며, 설정을 덮어쓰는 대신 오류와 함께 설치를 중단합니다.

## 설정

자격 증명은 `~/.arize/harness/config.json`에 있습니다. 환경 변수는 `config.json`의 값을 재정의하며, 모든 Devin 세션에 적용되도록 셸 프로필에 설정할 수 있습니다.

```bash
export PHOENIX_ENDPOINT="http://localhost:6006"
export PHOENIX_API_KEY="<your-api-key>"   # optional, only if auth is enabled
export PHOENIX_PROJECT="devin"
export ARIZE_TRACE_ENABLED="true"
```

Phoenix 백엔드에서는 `PHOENIX_PROJECT`(또는 `PHOENIX_PROJECT_NAME`)로 프로젝트 이름을 설정하세요. 여기서는 `ARIZE_PROJECT_NAME`이 무시됩니다. `ARIZE_TRACE_ENABLED`는 백엔드와 무관한 하네스 설정이며, 대상에 관계없이 `ARIZE_` 접두사를 유지합니다.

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

### 기본 설정

| 설정 | 기본값 |
| :--- | :--- |
| 하네스 키 | `devin` |
| 프로젝트 이름 | `devin` |
| Phoenix 엔드포인트 | `http://localhost:6006` |
| 훅 구성 파일 | `~/.config/devin/config.json`(Windows: `%APPDATA%\devin\config.json`) |
| 등록되는 훅 이벤트 | `Stop`, `SessionEnd` |
| 데이터 소스 | `~/.local/share/devin/cli/sessions.db`, 읽기 전용으로 엶 |
| 상태 디렉터리 | `~/.arize/harness/state/devin/` |
| 로그 파일 | `~/.arize/harness/logs/devin.log` |

!!! note

    Windows에서는 구성 파일만 `%APPDATA%`로 옮겨집니다. 세션 데이터베이스는 macOS 및 Linux와 같은 구조로 홈 디렉터리 기준 `%USERPROFILE%\.local\share\devin\cli\sessions.db`에 그대로 있습니다. 트레이스가 나타나지 않으면 `~/.arize/harness/logs/devin.log`에서 훅이 시도한 데이터베이스 경로를 확인하세요.

## 관찰하기

추적을 켜면 Devin 활동이 Phoenix로 스트리밍됩니다. 각 에이전트 상호작용은 트레이스로 캡처됩니다. 다음을 볼 수 있습니다.

- **상호작용 트레이스**: 에이전트 응답마다 하나씩 생기는 루트 에이전트 스팬이며, 입력으로 사용자 프롬프트, 출력으로 최종 어시스턴트 텍스트, 모델 이름, 상호작용 토큰 합계를 담습니다
- **LLM 스팬**: 실제 모델 생성마다 하나씩 생기며, 해당 생성의 프롬프트, 완성, 캐시 토큰 수, 모델 이름, 추론 내용을 담습니다
- **도구 스팬**: 도구 호출마다 하나씩 생기며, 호출을 실행한 LLM 스팬을 부모로 하고 직렬화된 도구 인수를 입력으로 담습니다
- **세션 그룹화**: 같은 세션의 상호작용이 `session.id`로 묶입니다

실제 생성은 `metadata.request_id`로 중복이 제거됩니다. Devin은 대화가 길어지면서 메시지 체인을 다시 만들기 때문에 같은 생성이 새 노드 ID로 다시 나타납니다. 세션별, 요청별 워터마크가 각 생성을 정확히 한 번만 내보내도록 보장합니다. 데이터베이스는 WAL을 존중하는 읽기 전용 모드로 열리므로, Devin의 쓰기 작업을 방해하지 않으면서 최신 턴의 행을 볼 수 있습니다.

### 스팬 형태

루트 에이전트 스팬은 `session.id`, `input.value`, `output.value`, `llm.model_name`, `llm.token_count.*` 합계(`prompt_details.cache_read`와 `prompt_details.cache_write` 포함), `project.name`, 선택 사항인 `user.id`, 에이전트 백엔드를 나타내는 `devin.backend`를 담습니다.

### 전달되지 않는 항목

- **LLM 스팬에는 `input.value`가 없습니다.** 생성마다 모델에 보낸 프롬프트 메시지는 데이터베이스에서 재구성하지 않으므로, 상호작용의 사용자 프롬프트는 대신 루트 에이전트 스팬에 있습니다. 어시스턴트 텍스트나 추론 없이 도구 호출만 실행한 생성은 `output.value`가 비어 있으며, 눈에 보이는 출력은 사용자에게 답하는 이후의 생성에 나타납니다. 손실되는 출력은 없으며, 출력은 그것을 만든 생성에 귀속됩니다.
- **도구 출력은 최선 노력 방식입니다.** `Stop`이 실행되는 순간에 도구 결과가 라이브 데이터베이스에 있다고 보장할 수 없으므로, 도구 스팬에 입력 인수만 담길 수 있습니다.

## 레퍼런스

환경 변수, 기본 파일 경로, 문제 해결 단계의 전체 목록은 [Devin 추적 README](https://github.com/Arize-ai/coding-harness-tracing/blob/main/tracing/devin/README.md)를 참고하세요.

오류는 항상 `~/.arize/harness/logs/devin.log`에 기록됩니다. 일상적인 훅 활동도 기록하려면 Devin을 시작하기 전에 `export ARIZE_VERBOSE=true`를 설정하세요.

## 제거

```bash
curl -sSL https://raw.githubusercontent.com/Arize-ai/coding-harness-tracing/main/install.sh | bash -s -- uninstall devin
```

제거하면 설치 프로그램이 추가한 `Stop` 및 `SessionEnd` 훅 항목만 제거되고, 직접 추가한 훅은 그대로 남습니다.

## 자료

- **[Arize Coding Harness Tracing](https://github.com/Arize-ai/coding-harness-tracing)**

- **[OpenInference](https://github.com/Arize-ai/openinference)**

- **[Devin](https://devin.ai/)**
