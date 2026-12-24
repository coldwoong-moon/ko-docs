<!-- 원문: https://arize.com/docs/phoenix/integrations/coding-agents/gemini | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# Gemini CLI

Gemini CLI의 세션, 에이전트 단계, 모델 호출, 도구 호출을 Phoenix에서 추적합니다.

> 완전한 관측 가능성을 위해 Gemini CLI의 세션, 에이전트 단계, 모델 호출, 도구 호출을 Phoenix에서 추적합니다.

[coding-harness-tracing](https://github.com/Arize-ai/coding-harness-tracing) 도구 모음으로 [Gemini CLI](https://github.com/google-gemini/gemini-cli) 세션을 Phoenix에서 추적하세요. 모든 턴은 모델 호출, 실행한 각 도구, 토큰 사용량이 담긴 트레이스로 나타나며 해당 세션으로 묶입니다. 애플리케이션 코드를 변경할 필요가 없습니다. 도구 모음은 Gemini CLI의 수명 주기 이벤트에 연결되어 [OpenInference](https://github.com/Arize-ai/openinference) 스팬을 Phoenix로 스트리밍합니다.

## Phoenix 시작하기

Phoenix를 시작하는 가장 빠른 방법은 [무료 Phoenix Cloud 계정](https://app.arize.com/auth/phoenix/signup?utm_source=phoenix-docs&utm_medium=web&utm_campaign=px-to-ax&utm_content=gemini)에 가입하는 것입니다. 원한다면 [터미널](../../self-hosting/deployment-options/terminal.md)에서 Phoenix를 실행하거나 [직접 호스팅](../../self-hosting.md)할 수도 있습니다.

Phoenix 인스턴스의 설정 페이지로 이동하여 **엔드포인트**와 **API 키**를 찾으세요. 셀프 호스팅 Phoenix의 기본값은 `http://localhost:6006`이며, API 키는 인증이 켜져 있을 때만 필요합니다.

## 설치

**curl 설치 프로그램**이 가장 간단합니다. Phoenix 자격 증명을 저장해 주는 짧은 마법사를 실행합니다. 체크아웃한 소스에서 설치 프로그램을 실행하고 싶다면 **로컬 클론**을 사용하세요.

### Curl 설치 프로그램(권장)

**macOS / Linux:**

```bash
curl -sSL https://raw.githubusercontent.com/Arize-ai/coding-harness-tracing/main/install.sh | bash -s -- gemini
```

**Windows(PowerShell):**

```powershell
iwr -useb https://raw.githubusercontent.com/Arize-ai/coding-harness-tracing/main/install.bat -OutFile $env:TEMP\install.bat
& $env:TEMP\install.bat gemini
```

### 로컬 클론

```bash
git clone https://github.com/Arize-ai/coding-harness-tracing.git
cd coding-harness-tracing
./install.sh gemini        # macOS / Linux
install.bat gemini         # Windows
```

설치 프로그램이 백엔드(**Phoenix**를 선택한 다음 엔드포인트와 선택 사항인 API 키를 입력하세요)와 프로젝트 이름을 묻고, 이를 `~/.arize/harness/config.json`에 쓰고, `~/.gemini/settings.json`에 훅을 등록합니다.

## 설정

자격 증명은 `~/.arize/harness/config.json`에 있습니다. 환경 변수는 `config.json`의 값을 재정의하며, 셸 프로필에 설정할 수 있습니다.

```bash
export PHOENIX_ENDPOINT="http://localhost:6006"
export PHOENIX_API_KEY="<your-api-key>"   # optional, only if auth is enabled
export PHOENIX_PROJECT="gemini"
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

추적을 켜면 Gemini CLI 활동이 Phoenix로 스트리밍됩니다. 다음을 볼 수 있습니다.

- **턴 트레이스**: 각 에이전트 턴이 `Turn`(CHAIN) 스팬이 되며, 프롬프트가 입력이고 최종 응답이 출력입니다
- **LLM 스팬**: 모델 호출마다 `LLM: <model>` 스팬이 하나씩 생기며 모델 이름과 토큰 수가 있습니다
- **도구 스팬**: 도구 호출(`read_file`, `run_shell_command` 등)마다 하나씩 생기며 입력, 출력, 소요 시간이 있습니다
- **세션 그룹화**: 같은 세션의 모든 턴이 `session_id`로 묶입니다

## 레퍼런스

환경 변수, 기본 파일 경로, 문제 해결 단계의 전체 목록은 [Gemini 추적 README](https://github.com/Arize-ai/coding-harness-tracing/blob/main/tracing/gemini/README.md)를 참고하세요.

## 제거

```bash
curl -sSL https://raw.githubusercontent.com/Arize-ai/coding-harness-tracing/main/install.sh | bash -s -- uninstall gemini
```

## 자료

- **[Arize Coding Harness Tracing](https://github.com/Arize-ai/coding-harness-tracing)**

- **[OpenInference](https://github.com/Arize-ai/openinference)**

- **[Gemini CLI](https://github.com/google-gemini/gemini-cli)**
