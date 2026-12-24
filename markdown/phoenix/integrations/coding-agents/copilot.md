<!-- 원문: https://arize.com/docs/phoenix/integrations/coding-agents/copilot | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# GitHub Copilot

VS Code의 GitHub Copilot과 Copilot CLI 세션을 Phoenix에서 추적합니다.

> 완전한 관측 가능성을 위해 VS Code의 GitHub Copilot과 Copilot CLI 세션을 Phoenix에서 추적합니다.

[coding-harness-tracing](https://github.com/Arize-ai/coding-harness-tracing) 도구 모음으로 VS Code나 CLI의 [GitHub Copilot](https://github.com/features/copilot) 세션을 Phoenix에서 추적하세요. 모든 턴은 트레이스로 나타나며, 각 도구 호출과 모든 하위 에이전트가 중첩 스팬으로 캡처되어 해당 세션으로 묶입니다. 애플리케이션 코드를 변경할 필요가 없습니다. 도구 모음은 Copilot의 자체 이벤트에 연결되어 [OpenInference](https://github.com/Arize-ai/openinference) 스팬을 Phoenix로 스트리밍합니다. VS Code는 이벤트별 훅 파일을 사용하고, CLI는 단일 `hooks.json`을 사용합니다.

## Phoenix 시작하기

Phoenix를 시작하는 가장 빠른 방법은 [무료 Phoenix Cloud 계정](https://app.arize.com/auth/phoenix/signup?utm_source=phoenix-docs&utm_medium=web&utm_campaign=px-to-ax&utm_content=copilot)에 가입하는 것입니다. 원한다면 [터미널](../../self-hosting/deployment-options/terminal.md)에서 Phoenix를 실행하거나 [직접 호스팅](../../self-hosting.md)할 수도 있습니다.

Phoenix 인스턴스의 설정 페이지로 이동하여 **엔드포인트**와 **API 키**를 찾으세요. 셀프 호스팅 Phoenix의 기본값은 `http://localhost:6006`이며, API 키는 인증이 켜져 있을 때만 필요합니다.

## 설치

Copilot 훅은 `.github/hooks/` 아래에 **프로젝트 수준**으로 설치됩니다. 추적하려는 각 저장소의 루트에서 설치 프로그램을 실행하세요.

**curl 설치 프로그램**이 가장 간단합니다. Phoenix 자격 증명을 저장해 주는 짧은 마법사를 실행합니다. 체크아웃한 소스에서 설치 프로그램을 실행하고 싶다면 **로컬 클론**을 사용하세요.

### Curl 설치 프로그램(권장)

**macOS / Linux:**

```bash
cd /path/to/your/project
curl -sSL https://raw.githubusercontent.com/Arize-ai/coding-harness-tracing/main/install.sh | bash -s -- copilot
```

**Windows(PowerShell):**

```powershell
cd C:\path\to\your\project
iwr -useb https://raw.githubusercontent.com/Arize-ai/coding-harness-tracing/main/install.bat -OutFile $env:TEMP\install.bat
& $env:TEMP\install.bat copilot
```

### 로컬 클론

```bash
git clone https://github.com/Arize-ai/coding-harness-tracing.git
cd /path/to/your/project
/path/to/coding-harness-tracing/install.sh copilot         # macOS / Linux
\path\to\coding-harness-tracing\install.bat copilot        # Windows
```

설치 프로그램이 백엔드(**Phoenix**를 선택한 다음 엔드포인트와 선택 사항인 API 키를 입력하세요)와 프로젝트 이름을 묻고, 이를 `~/.arize/harness/config.json`에 쓰고, 현재 프로젝트에 VS Code(`.github/hooks/*.json`) 훅과 Copilot CLI(`.github/hooks/hooks.json`) 훅을 등록합니다.

## 설정

자격 증명은 `~/.arize/harness/config.json`에 있으며 모든 프로젝트에 적용됩니다. 프로젝트별 환경 변수는 `config.json`을 재정의하며, 셸 프로필에 설정할 수 있습니다.

```bash
export PHOENIX_ENDPOINT="http://localhost:6006"
export PHOENIX_API_KEY="<your-api-key>"   # optional, only if auth is enabled
export PHOENIX_PROJECT="copilot"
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

추적을 켜면 VS Code와 CLI의 Copilot 활동이 모두 Phoenix로 스트리밍됩니다. 다음을 볼 수 있습니다.

- **턴 트레이스**: 각 프롬프트 → 응답 주기가 부모 스팬이 됩니다
- **도구 스팬**: 입력, 출력, 소요 시간이 포함된 각 도구 호출의 중첩 스팬
- **하위 에이전트 스팬**: Copilot이 생성한 모든 하위 에이전트의 활동(VS Code)
- **오류 스팬**: CLI의 `errorOccurred` 이벤트
- **세션 그룹화**: 같은 세션의 모든 턴이 `session_id`로 묶입니다

## 레퍼런스

환경 변수, 기본 파일 경로, 문제 해결 단계의 전체 목록은 [Copilot 추적 README](https://github.com/Arize-ai/coding-harness-tracing/blob/main/tracing/copilot/README.md)를 참고하세요.

## 제거

훅을 설치한 프로젝트 루트에서 실행하세요.

```bash
curl -sSL https://raw.githubusercontent.com/Arize-ai/coding-harness-tracing/main/install.sh | bash -s -- uninstall copilot
```

## 자료

- **[Arize Coding Harness Tracing](https://github.com/Arize-ai/coding-harness-tracing)**

- **[OpenInference](https://github.com/Arize-ai/openinference)**

- **[GitHub Copilot](https://github.com/features/copilot)**
