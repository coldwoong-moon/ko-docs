<!-- 원문: https://arize.com/docs/phoenix/integrations/coding-agents/codex | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# Codex

OpenAI Codex CLI의 에이전트 턴과 도구 호출을 Phoenix에서 추적합니다.

> 완전한 관측 가능성을 위해 Codex CLI의 에이전트 턴과 도구 호출을 Phoenix에서 추적합니다.

[coding-harness-tracing](https://github.com/Arize-ai/coding-harness-tracing) 도구 모음으로 [Codex](https://openai.com/index/codex-cli-open-source/) CLI 세션을 Phoenix에서 추적하세요. 모든 턴은 모델 호출, 실행한 각 도구, 토큰 사용량이 담긴 트레이스로 나타나며 해당 세션으로 묶입니다. 애플리케이션 코드를 변경할 필요가 없습니다. 도구 모음은 Codex의 `notify` 이벤트에 연결되어 [OpenInference](https://github.com/Arize-ai/openinference) 스팬을 Phoenix로 스트리밍합니다.

## Phoenix 시작하기

Phoenix를 시작하는 가장 빠른 방법은 [무료 Phoenix Cloud 계정](https://app.arize.com/auth/phoenix/signup?utm_source=phoenix-docs&utm_medium=web&utm_campaign=px-to-ax&utm_content=codex)에 가입하는 것입니다. 원한다면 [터미널](../../self-hosting/deployment-options/terminal.md)에서 Phoenix를 실행하거나 [직접 호스팅](../../self-hosting.md)할 수도 있습니다.

Phoenix 인스턴스의 설정 페이지로 이동하여 **엔드포인트**와 **API 키**를 찾으세요. 셀프 호스팅 Phoenix의 기본값은 `http://localhost:6006`이며, API 키는 인증이 켜져 있을 때만 필요합니다.

## 설치

**curl 설치 프로그램**이 가장 간단합니다. Phoenix 자격 증명을 저장해 주는 짧은 마법사를 실행합니다. 체크아웃한 소스에서 설치 프로그램을 실행하고 싶다면 **로컬 클론**을 사용하세요.

### Curl 설치 프로그램(권장)

**macOS / Linux:**

```bash
curl -sSL https://raw.githubusercontent.com/Arize-ai/coding-harness-tracing/main/install.sh | bash -s -- codex
```

**Windows(PowerShell):**

```powershell
iwr -useb https://raw.githubusercontent.com/Arize-ai/coding-harness-tracing/main/install.bat -OutFile $env:TEMP\install.bat
& $env:TEMP\install.bat codex
```

### 로컬 클론

```bash
git clone https://github.com/Arize-ai/coding-harness-tracing.git
cd coding-harness-tracing
./install.sh codex         # macOS / Linux
install.bat codex          # Windows
```

설치 프로그램이 백엔드(**Phoenix**를 선택한 다음 엔드포인트와 선택 사항인 API 키를 입력하세요)와 프로젝트 이름을 묻습니다. 업데이트가 적용되도록 설치 후 새 셸을 여세요.

## 설정

자격 증명은 `~/.arize/harness/config.json`에 있습니다. 범주별로 재정의하려면 `~/.codex/arize-env.sh`에 환경 변수를 설정하세요. notify 훅이 이 파일을 자동으로 불러옵니다. 환경 변수 값이 `config.json`보다 우선합니다.

```bash
export PHOENIX_ENDPOINT="http://localhost:6006"
export PHOENIX_API_KEY="<your-api-key>"   # optional, only if auth is enabled
export PHOENIX_PROJECT="codex"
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
| `ARIZE_LOG_TOOL_CONTENT` | 도구 호출 출력 내용 |

## 관찰하기

추적을 켜면 Codex 활동이 Phoenix로 스트리밍됩니다. 다음을 볼 수 있습니다.

- **턴 트레이스**: 각 에이전트 턴(사용자 프롬프트부터 어시스턴트 응답까지)이 부모 LLM 스팬이 됩니다
- **도구 호출 스팬**: 도구 결정과 결과 쌍마다 하나씩 생깁니다
- **세션 그룹화**: 같은 세션의 모든 턴이 `session.id`로 묶입니다
- **모델과 토큰 사용량**: 모든 턴 스팬에 모델 이름과 프롬프트, 완성, 총 토큰 수가 있습니다

![두 개의 턴이 함께 묶인 Codex 세션의 Phoenix 세션 뷰. 각 턴의 토큰 수, 비용, 지연 시간과 선택한 턴들의 입력 및 출력이 표시됨](../../../../phoenix/img/assets_images_coding-harnesses_codex-session.png.webp)

*하나의 세션 뷰에 함께 묶인 Codex 턴*

아무 턴 트레이스나 열어 부모 모델 생성과 자식 도구 호출을 포함한 전체 스팬 트리를 살펴보세요.

![Codex 턴의 트레이스 트리를 보여 주는 Phoenix 트레이스 뷰. LLM 스팬과 중첩된 exec_command 및 apply_patch 도구 스팬이 있고, 스팬의 모델, 입력, 토큰 수, 비용, 지연 시간이 함께 표시됨](../../../../phoenix/img/assets_images_coding-harnesses_codex-trace.png.webp)

*Codex 턴의 상세 트레이스 뷰*

## 레퍼런스

환경 변수, 기본 파일 경로, 문제 해결 단계의 전체 목록은 [Codex 추적 README](https://github.com/Arize-ai/coding-harness-tracing/blob/main/tracing/codex/README.md)를 참고하세요.

## 제거

```bash
curl -sSL https://raw.githubusercontent.com/Arize-ai/coding-harness-tracing/main/install.sh | bash -s -- uninstall codex
```

## 자료

- **[Arize Coding Harness Tracing](https://github.com/Arize-ai/coding-harness-tracing)**

- **[OpenInference](https://github.com/Arize-ai/openinference)**

- **[Codex CLI](https://developers.openai.com/codex/cli)**
