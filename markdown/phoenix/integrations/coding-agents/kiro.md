<!-- 원문: https://arize.com/docs/phoenix/integrations/coding-agents/kiro | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# Kiro

Kiro CLI의 에이전트 턴, 도구 호출, 크레딧 사용량을 Phoenix에서 추적합니다.

> 완전한 관측 가능성을 위해 Kiro CLI의 에이전트 턴, 도구 호출, 크레딧 사용량을 Phoenix에서 추적합니다.

[coding-harness-tracing](https://github.com/Arize-ai/coding-harness-tracing) 도구 모음으로 [Kiro](https://kiro.dev) CLI 세션을 Phoenix에서 추적하세요. 모든 턴은 모델 호출, 실행한 각 도구, 크레딧 비용, 턴 소요 시간이 담긴 트레이스로 나타나며 해당 세션으로 묶입니다. 애플리케이션 코드를 변경할 필요가 없습니다. 도구 모음은 Kiro 에이전트에 훅을 등록하고 [OpenInference](https://github.com/Arize-ai/openinference) 스팬을 Phoenix로 스트리밍합니다.

## Phoenix 시작하기

Phoenix를 시작하는 가장 빠른 방법은 [무료 Phoenix Cloud 계정](https://app.arize.com/auth/phoenix/signup?utm_source=phoenix-docs&utm_medium=web&utm_campaign=px-to-ax&utm_content=kiro)에 가입하는 것입니다. 원한다면 [터미널](../../self-hosting/deployment-options/terminal.md)에서 Phoenix를 실행하거나 [직접 호스팅](../../self-hosting.md)할 수도 있습니다.

Phoenix 인스턴스의 설정 페이지로 이동하여 **엔드포인트**와 **API 키**를 찾으세요. 셀프 호스팅 Phoenix의 기본값은 `http://localhost:6006`이며, API 키는 인증이 켜져 있을 때만 필요합니다.

## 설치

**curl 설치 프로그램**이 가장 간단합니다. Phoenix 자격 증명을 저장해 주는 짧은 마법사를 실행합니다. 체크아웃한 소스에서 설치 프로그램을 실행하고 싶다면 **로컬 클론**을 사용하세요.

### Curl 설치 프로그램(권장)

**macOS / Linux:**

```bash
curl -sSL https://raw.githubusercontent.com/Arize-ai/coding-harness-tracing/main/install.sh | bash -s -- kiro
```

**Windows(PowerShell):**

```powershell
iwr -useb https://raw.githubusercontent.com/Arize-ai/coding-harness-tracing/main/install.bat -OutFile $env:TEMP\install.bat
& $env:TEMP\install.bat kiro
```

### 로컬 클론

```bash
git clone https://github.com/Arize-ai/coding-harness-tracing.git
cd coding-harness-tracing
./install.sh kiro          # macOS / Linux
install.bat kiro           # Windows
```

설치 프로그램이 다음 항목을 차례로 묻습니다.

1. **에이전트 이름**: 훅을 설치할 Kiro 에이전트(기본값: `arize-traced`)
1. **기본값으로 설정**: 이 에이전트가 기본으로 사용되도록 `kiro-cli agent set-default <name>`을 실행할지 여부
1. **백엔드**: **Phoenix**를 선택하고 엔드포인트와 선택 사항인 API 키를 입력합니다
1. **프로젝트 이름**: 백엔드의 프로젝트 이름(기본값: `kiro`)
1. **사용자 ID**: 모든 스팬에 추가되는 선택 사항인 사용자 식별자
1. **로깅**: 스팬에 프롬프트 텍스트, 도구 내용, 도구 세부 정보를 포함할지 여부

설치한 후에는 평소처럼 Kiro를 실행하세요. 설치 중에 추적되는 에이전트를 기본값으로 설정했다면 다음과 같습니다.

```bash
kiro-cli chat
```

그렇지 않으면 Kiro가 추적되는 에이전트를 사용하도록 명시적으로 지정하세요.

```bash
kiro-cli chat --agent arize-traced
```

## 설정

자격 증명은 `~/.arize/harness/config.json`의 `harnesses.kiro` 아래에 있습니다(설치 프로그램이 씁니다). 환경 변수는 `config.json`의 값을 재정의하며, 모든 Kiro 세션에 적용되도록 셸 프로필에 설정할 수 있습니다.

```bash
export PHOENIX_ENDPOINT="http://localhost:6006"
export PHOENIX_API_KEY="<your-api-key>"   # optional, only if auth is enabled
export PHOENIX_PROJECT="kiro"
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

같은 플래그를 `config.json`의 `harnesses.kiro.logging` 아래에 `log_prompts`, `log_tool_details`, `log_tool_content`로 설정할 수도 있습니다. 환경 변수가 우선합니다.

## 관찰하기

추적을 켜면 Kiro 활동이 Phoenix로 스트리밍됩니다. 다음을 볼 수 있습니다.

- **턴 트레이스**: 각 에이전트 턴(사용자 프롬프트부터 어시스턴트 응답까지)이 부모 LLM 스팬이 됩니다
- **도구 호출 스팬**: 도구 사전/사후 이벤트 쌍마다 하나씩 생기며 LLM 턴을 부모로 합니다
- **세션 그룹화**: 같은 Kiro 세션의 모든 턴이 `session.id`로 묶입니다
- **크레딧 비용**: Kiro는 토큰이 아니라 크레딧으로 사용량을 계량하며, 비용은 `kiro.cost.credits`로 캡처됩니다
- **모델과 소요 시간**: 세션 사이드카에서 가져온 `llm.model_name`, `kiro.turn_duration_ms`, `kiro.context_usage_percentage`

### 스팬 어트리뷰트

LLM 스팬은 `~/.kiro/sessions/cli/<session_id>.json`에 있는 세션 사이드카의 모델 이름, 크레딧 비용, 계량 사용량, 턴 소요 시간으로 보강됩니다. 보강에 실패해도 문제가 되지 않습니다. 사이드카를 사용할 수 없으면 기본 어트리뷰트만 있는 스팬을 내보냅니다.

| 어트리뷰트 | 설명 |
| :-------- | :---------- |
| `session.id` | Kiro 세션 UUID |
| `llm.model_name` | 세션 사이드카의 모델 ID |
| `kiro.cost.credits` | 계량 데이터에서 가져온 크레딧 비용 |
| `kiro.metering_usage` | 전체 계량 사용량 JSON |
| `kiro.turn_duration_ms` | 턴 소요 시간(밀리초) |
| `kiro.agent_name` | Kiro 에이전트의 이름 |
| `kiro.context_usage_percentage` | 컨텍스트 창 사용률 |

## 알려진 제한 사항

- **토큰 수가 0입니다.** 현재 버전의 Kiro CLI는 프롬프트나 완성 토큰 수를 보고하지 않으며 대신 크레딧으로 계량합니다. 토큰 수 어트리뷰트는 0이면 생략됩니다. `kiro.cost.credits`를 참고하세요.
- **FIFO 도구 매칭.** Kiro는 도구 호출 ID를 노출하지 않으므로 도구 사전/사후 이벤트를 FIFO 스택으로 짝짓습니다. 이는 세션 안에서 도구가 순차적으로 실행된다고 가정합니다.
- **워크스페이스별 에이전트는 지원되지 않습니다.** `~/.kiro/agents/` 아래의 전역 에이전트만 계측됩니다.

## 레퍼런스

환경 변수, 기본 파일 경로, 문제 해결 단계의 전체 목록은 [Kiro 추적 README](https://github.com/Arize-ai/coding-harness-tracing/blob/main/tracing/kiro/README.md)를 참고하세요.

## 제거

```bash
curl -sSL https://raw.githubusercontent.com/Arize-ai/coding-harness-tracing/main/install.sh | bash -s -- uninstall kiro
```

제거하면 모든 Kiro 에이전트 파일에서 훅 항목이 제거됩니다. 설치 프로그램이 `arize-traced` 에이전트를 만들었다면 해당 에이전트 파일은 삭제되며, 기존에 있던 에이전트는 보존됩니다.

## 자료

- **[Arize Coding Harness Tracing](https://github.com/Arize-ai/coding-harness-tracing)**

- **[OpenInference](https://github.com/Arize-ai/openinference)**

- **[Kiro 문서](https://kiro.dev)**
