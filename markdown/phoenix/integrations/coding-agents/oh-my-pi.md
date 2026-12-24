<!-- 원문: https://arize.com/docs/phoenix/integrations/coding-agents/oh-my-pi | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# Oh My Pi

Oh My Pi(omp) 터미널 코딩 세션, 모델 호출, 도구 사용, 토큰 비용을 Phoenix에서 추적합니다.

> 완전한 관측 가능성을 위해 Oh My Pi(omp) 터미널 코딩 세션, 모델 호출, 도구 사용, 토큰 비용을 Phoenix로 추적합니다.

[coding-harness-tracing](https://github.com/Arize-ai/coding-harness-tracing) 도구 모음으로 [Oh My Pi(omp)](https://github.com/can1357/oh-my-pi) 세션을 Phoenix에서 추적하세요. 모든 실행은 모델 호출, 도구 호출, 인라인 토큰 사용량이 담긴 트레이스로 나타나며 해당 세션으로 묶입니다. 애플리케이션 코드를 변경할 필요가 없습니다. 도구 모음은 omp의 수명 주기 이벤트에 연결되어 [OpenInference](https://github.com/Arize-ai/openinference) 스팬을 Phoenix로 스트리밍합니다.

## Phoenix 시작하기

Phoenix를 시작하는 가장 빠른 방법은 [무료 Phoenix Cloud 계정](https://app.arize.com/auth/phoenix/signup?utm_source=phoenix-docs&utm_medium=web&utm_campaign=px-to-ax&utm_content=oh-my-pi)에 가입하는 것입니다. 원한다면 [터미널](../../self-hosting/deployment-options/terminal.md)에서 Phoenix를 실행하거나 [직접 호스팅](../../self-hosting.md)할 수도 있습니다.

Phoenix 인스턴스의 설정 페이지로 이동하여 **엔드포인트**와 **API 키**를 찾으세요. 셀프 호스팅 Phoenix의 기본값은 `http://localhost:6006`이며, API 키는 인증이 켜져 있을 때만 필요합니다.

## 설치

**curl 설치 프로그램**이 가장 간단합니다. Phoenix 자격 증명을 저장해 주는 짧은 마법사를 실행합니다. 체크아웃한 소스에서 설치 프로그램을 실행하고 싶다면 **로컬 클론**을 사용하세요.

### Curl 설치 프로그램(권장)

**macOS / Linux:**

```bash
curl -sSL https://raw.githubusercontent.com/Arize-ai/coding-harness-tracing/main/install.sh | bash -s -- omp
```

**Windows(PowerShell):**

```powershell
iwr -useb https://raw.githubusercontent.com/Arize-ai/coding-harness-tracing/main/install.bat -OutFile $env:TEMP\install.bat
& $env:TEMP\install.bat omp
```

### 로컬 클론

```bash
git clone https://github.com/Arize-ai/coding-harness-tracing.git
cd coding-harness-tracing
./install.sh omp           # macOS / Linux
install.bat omp            # Windows
```

설치 프로그램이 백엔드(**Phoenix**를 선택한 다음 엔드포인트와 선택 사항인 API 키를 입력하세요)와 프로젝트 이름을 묻고, 자격 증명을 `~/.arize/harness/config.json`에 쓰고, 훅 심(shim)을 `~/.omp/extensions/arize-tracing.ts`에 복사하고, 심의 절대 경로를 `~/.omp/agent/settings.json`의 `extensions` 배열에 등록합니다. omp는 확장 디렉터리를 자동으로 검색하지 않으므로 이렇게 명시적으로 등록해야 하며, 설치 프로그램이 이를 대신 처리합니다.

확장이 로드되도록 설치 후 새 omp 세션을 여세요.

## 설정

자격 증명은 `~/.arize/harness/config.json`에 있습니다. 환경 변수는 `config.json`의 값을 재정의하며, omp를 시작하기 전에 셸 프로필에 설정할 수 있습니다.

```bash
export PHOENIX_ENDPOINT="http://localhost:6006"
export PHOENIX_API_KEY="<your-api-key>"   # optional, only if auth is enabled
export PHOENIX_PROJECT="omp"
export ARIZE_TRACE_ENABLED="true"
```

| 변수 | 용도 |
| :------- | :------ |
| `PHOENIX_ENDPOINT` | 대상 Phoenix 엔드포인트(기본값 `http://localhost:6006`) |
| `PHOENIX_API_KEY` | Phoenix API 키(인증이 켜져 있을 때만) |
| `ARIZE_TRACE_ENABLED` | 추적을 켜거나 끕니다 |
| `PHOENIX_PROJECT` | Phoenix 백엔드의 대상 프로젝트 이름(기본값 `omp`). `ARIZE_PROJECT_NAME`은 Arize 전용입니다 |
| `ARIZE_DRY_RUN` | 검증을 위해 스팬을 보내지 않고 훅을 실행합니다 |
| `ARIZE_USER_ID` | 트레이스를 특정 사용자에게 귀속시킵니다 |
| `ARIZE_VERBOSE` | 일상적인 핸들러 활동(이벤트 디스패치, 스팬 내보내기, 상태 전환)을 기록합니다 |
| `ARIZE_TRACE_DEBUG` | 살펴볼 수 있도록 원시 이벤트 페이로드를 `~/.arize/harness/state/debug/` 아래에 덤프합니다 |

런타임 재정의의 전체 목록은 [기본 README의 환경 변수 절](https://github.com/Arize-ai/coding-harness-tracing#environment-variables)을 참고하세요.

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

추적을 켜면 omp 활동이 Phoenix로 스트리밍됩니다. **에이전트 실행**마다 트레이스가 하나씩 생깁니다. 에이전트 실행은 사용자 프롬프트에서 시작하여 에이전트의 내부 턴/도구 사용 루프를 거쳐 최종 답변에 이르는 과정입니다. 각 트레이스는 다음과 같은 트리입니다.

- **턴 트레이스**: 각 에이전트 실행의 루트 스팬이며, 사용자 프롬프트가 입력이고 최종 어시스턴트 메시지가 출력입니다
- **LLM 스팬**: 루프의 모델 호출마다 하나씩 생기며, 모델 이름, 제공자, 프롬프트/완성/추론 토큰 수, 캐시 읽기/쓰기 토큰, 비용이 있습니다
- **도구 스팬**: 도구 호출마다 하나씩 생기며, 도구 호출을 결과와 짝짓고 이름, 입력 인수, 출력을 기록합니다
- **세션 그룹화**: 같은 세션의 모든 실행이 `session.id`로 묶입니다

토큰 사용량은 각 LLM 스팬에 직접 캡처됩니다. omp는 누적 사용량을 어시스턴트 메시지에 인라인으로 노출하므로, 모든 모델 호출에서 프롬프트, 완성, 추론, 캐시, 비용 값을 사용할 수 있습니다.

## 추적 확인하기

평소처럼 아무 omp 세션이나 실행하세요. omp는 시작할 때 등록된 확장을 로드하고 수명 주기 이벤트를 훅으로 전달합니다.

- 오류와 핸들러 stderr는 `~/.arize/harness/logs/omp.log`에 기록됩니다. 일상적인 핸들러 활동도 보려면 omp를 시작하기 전에 `export ARIZE_VERBOSE=true`를 설정하세요.
- 살펴볼 수 있도록 원시 이벤트 페이로드를 `~/.arize/harness/state/debug/` 아래에 덤프하려면 `export ARIZE_TRACE_DEBUG=true`를 설정하세요.
- Phoenix에서 구성한 프로젝트에 스팬이 나타나는지 확인하세요.

## 레퍼런스

환경 변수, 기본 파일 경로, 문제 해결 단계의 전체 목록은 [omp 추적 README](https://github.com/Arize-ai/coding-harness-tracing/blob/main/tracing/omp/README.md)를 참고하세요.

## 제거

```bash
curl -sSL https://raw.githubusercontent.com/Arize-ai/coding-harness-tracing/main/install.sh | bash -s -- uninstall omp
```

제거하면 `~/.omp/agent/settings.json`의 `extensions` 배열에서 심의 경로가 제거되고, `~/.omp/extensions/arize-tracing.ts`의 훅 파일이 삭제되며(Arize 헤더 표식이 있을 때만 삭제하므로 직접 만든 확장은 그대로 남습니다), `~/.arize/harness/config.json`에서 `harnesses.omp` 블록이 제거됩니다.

## 자료

- **[Arize Coding Harness Tracing](https://github.com/Arize-ai/coding-harness-tracing)**

- **[OpenInference](https://github.com/Arize-ai/openinference)**

- **[Oh My Pi](https://github.com/can1357/oh-my-pi)**
