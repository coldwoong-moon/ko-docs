<!-- 원문: https://arize.com/docs/phoenix/integrations/coding-agents/antigravity | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# Antigravity

Google Antigravity CLI와 IDE의 턴, 모델 호출, 도구 호출을 Phoenix에서 추적합니다.

> 완전한 관측 가능성을 위해 Google Antigravity CLI와 IDE의 턴, 모델 호출, 도구 호출을 Phoenix에서 추적합니다.

[Google Antigravity](https://antigravity.google/)는 Google의 에이전트 개발 플랫폼입니다. [coding-harness-tracing](https://github.com/Arize-ai/coding-harness-tracing) 도구 모음은 Antigravity 훅 이벤트를 계측하고 [OpenInference](https://github.com/Arize-ai/openinference) 스팬을 Phoenix로 스트리밍합니다. 각 사용자 턴은 트레이스 하나가 됩니다. 애플리케이션 코드를 변경할 필요가 없습니다.

이 하네스는 **트랜스크립트 기반**입니다. Antigravity의 훅은 포인터(`transcriptPath`, `conversationId`, `workspacePaths`)만 전달하는 제어 영역 트리거이며, 실제 모델 및 도구 내용은 에이전트가 턴마다 쓰는 `transcript_full.jsonl`에 있습니다. `Stop` 훅은 그 트랜스크립트를 파싱하여 스팬을 재구성합니다.

## Phoenix 시작하기

Phoenix를 시작하는 가장 빠른 방법은 [무료 Phoenix Cloud 계정](https://app.arize.com/auth/phoenix/signup?utm_source=phoenix-docs&utm_medium=web&utm_campaign=px-to-ax&utm_content=antigravity)에 가입하는 것입니다. 원한다면 [터미널](../../self-hosting/deployment-options/terminal.md)에서 Phoenix를 실행하거나 [직접 호스팅](../../self-hosting.md)할 수도 있습니다.

Phoenix 인스턴스의 설정 페이지로 이동하여 **엔드포인트**와 **API 키**를 찾으세요. 셀프 호스팅 Phoenix의 기본값은 `http://localhost:6006`이며, API 키는 인증이 켜져 있을 때만 필요합니다.

## 설치

**curl 설치 프로그램**이 가장 간단합니다. Phoenix 자격 증명을 저장해 주는 짧은 마법사를 실행합니다. 체크아웃한 소스에서 설치 프로그램을 실행하고 싶다면 **로컬 클론**을 사용하세요.

### Curl 설치 프로그램(권장)

**macOS / Linux:**

```bash
curl -sSL https://raw.githubusercontent.com/Arize-ai/coding-harness-tracing/main/install.sh | bash -s -- antigravity
```

**Windows(PowerShell):**

```powershell
iwr -useb https://raw.githubusercontent.com/Arize-ai/coding-harness-tracing/main/install.bat -OutFile $env:TEMP\install.bat
& $env:TEMP\install.bat antigravity
```

### 로컬 클론

```bash
git clone https://github.com/Arize-ai/coding-harness-tracing.git
cd coding-harness-tracing
./install.sh antigravity   # macOS / Linux
install.bat antigravity    # Windows
```

설치 프로그램이 백엔드(**Phoenix**를 선택한 다음 엔드포인트와 선택 사항인 API 키를 입력하세요)와 프로젝트 이름을 묻습니다. 자격 증명을 `~/.arize/harness/config.json`에 쓰고, Antigravity의 전역 훅 파일인 `~/.gemini/config/hooks.json`의 최상위 `arize-tracing` 키 아래에 훅을 등록합니다.

!!! note

    `~/.gemini/config/hooks.json`은 Antigravity의 훅 파일이며 Gemini CLI의 `~/.gemini/settings.json`과는 별개입니다. 두 하네스는 분리되어 있으므로 하나를 설치해도 다른 하나에 영향을 주지 않습니다. Gemini CLI에 대해서는 [Gemini CLI](gemini.md)를 참고하세요.

## 설정

자격 증명은 `~/.arize/harness/config.json`에 있습니다. 환경 변수는 `config.json`의 값을 재정의하며, 모든 Antigravity 세션에 적용되도록 셸 프로필에 설정할 수 있습니다.

```bash
export PHOENIX_ENDPOINT="http://localhost:6006"
export PHOENIX_API_KEY="<your-api-key>"   # optional, only if auth is enabled
export PHOENIX_PROJECT="antigravity"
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
| 하네스 키 | `antigravity` |
| 프로젝트 이름 | `antigravity` |
| Phoenix 엔드포인트 | `http://localhost:6006` |
| 훅 구성 파일 | `~/.gemini/config/hooks.json` |
| 등록되는 훅 이벤트 | `PreInvocation`, `Stop` |
| 상태 디렉터리 | `~/.arize/harness/state/antigravity/` |
| 로그 파일 | `~/.arize/harness/logs/antigravity.log` |

## 관찰하기

추적을 켜면 Antigravity 활동이 Phoenix로 스트리밍됩니다. 다음을 볼 수 있습니다.

- **턴 트레이스**: 사용자 턴마다 하나씩 생기는 `Turn` 체인 스팬이며 트레이스의 루트입니다
- **LLM 스팬**: 이름은 `LLM: {model}`이며 턴의 모델 호출마다 하나씩 생깁니다
- **도구 스팬**: 도구 호출마다 하나씩 생기며 `tool.name`을 담습니다
- **세션 그룹화**: 같은 대화의 턴이 `session.id`로 묶입니다

### 캡처하는 훅

| 훅 | 캡처하는 데이터 |
| :--- | :------------ |
| `PreInvocation` | 각 모델 호출 전에 실행되며 턴 상태를 기록합니다 |
| `Stop` | 사용자 턴이 끝난 후 실행되며 트랜스크립트를 파싱하여 전체 스팬 트리를 내보냅니다 |

각 훅의 타임아웃은 30초입니다. 조정해야 한다면 하네스의 `constants.py`에 있는 `HOOK_TIMEOUT_SECONDS`를 참고하세요.

## 제한 사항

**토큰 수는 캡처되지 않습니다.** Antigravity는 훅 페이로드와 트랜스크립트를 포함한 어떤 로컬 표면에도 턴별 토큰 사용량을 노출하지 않습니다. 0으로 보고하는 대신, `llm.token_count.*` 어트리뷰트를 Antigravity 스팬에서 의도적으로 제외합니다.

## 레퍼런스

환경 변수, 기본 파일 경로, 문제 해결 단계의 전체 목록은 [Antigravity 추적 README](https://github.com/Arize-ai/coding-harness-tracing/blob/main/tracing/antigravity/README.md)를 참고하세요.

오류는 항상 `~/.arize/harness/logs/antigravity.log`에 기록됩니다. 일상적인 훅 활동도 기록하려면 Antigravity를 시작하기 전에 `export ARIZE_VERBOSE=true`를 설정하세요.

## 제거

```bash
curl -sSL https://raw.githubusercontent.com/Arize-ai/coding-harness-tracing/main/install.sh | bash -s -- uninstall antigravity
```

## 자료

- **[Arize Coding Harness Tracing](https://github.com/Arize-ai/coding-harness-tracing)**

- **[OpenInference](https://github.com/Arize-ai/openinference)**

- **[Google Antigravity](https://antigravity.google/)**
