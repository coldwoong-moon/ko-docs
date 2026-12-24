<!-- 원문: https://arize.com/docs/phoenix/integrations/developer-tools/cli | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# Phoenix CLI

`px`는 Phoenix CLI입니다. 터미널이 있는 모든 코딩 에이전트가 이를 사용해 트레이스, 세션, 데이터셋, 실험, 프롬프트에 접근할 수 있습니다. 평범한 말로 요청하면 에이전트가 `px`를 실행합니다. [`phoenix-cli` 스킬](skills.md)이 에이전트에 명령을 가르칩니다.

## CLI와 MCP 서버 중 무엇을 사용할까요?

[MCP 서버](../mcp.md)부터 시작하세요. 플러그인이 설정하는 것이 바로 이 서버이며, 모든 Phoenix 작업을 수행할 수 있고, 서버와 버전이 맞는 Phoenix 스킬을 제공합니다. CLI는 선택 사항입니다.

다음 중 하나라도 원한다면 CLI를 추가하세요.

- 직접 보고, 복사하고, 실행할 수 있는 명령.
- 스크립트와 CI에서 Phoenix에 접근하기.
- 셸은 있지만 MCP를 지원하지 않는 에이전트.

| | Phoenix CLI(`px`) | [MCP 서버](../mcp.md) |
| --- | --- | --- |
| 설정 | 설치하고 `PHOENIX_ENDPOINT` 설정 | [플러그인](coding-agents.md#plugins), 또는 에이전트의 MCP 설정에 있는 `<your-endpoint>/mcp` |
| 표면 | `px` 명령 | 한 번의 `execute` 호출로 조합하는 모든 Phoenix REST 작업 |
| 출력 | 테이블 또는 `--format json` | 서버 측에서 필터링하고 조인한 결과 |
| 스킬 | 파일로 설치하는 `phoenix-cli` | 서버가 제공하는, `phoenix-cli`를 제외한 모든 공개 스킬 |

## 설치

Phoenix CLI를 전역으로 설치합니다.

```bash
npm install -g @arizeai/phoenix-cli
```

Phoenix 인스턴스를 가리키게 합니다. 인스턴스에 인증이 활성화되어 있으면 `PHOENIX_API_KEY`를 추가하세요.

```bash
export PHOENIX_ENDPOINT=http://localhost:6006
```

설치와 연결을 확인합니다.

```bash
px --help
px project list
```

`project list`는 트레이스를 보내기 전에도 동작합니다. 모든 Phoenix에는 처음 시작할 때 만들어지는 `default`라는 프로젝트가 있으며, 프로젝트 이름을 지정하지 않은 트레이스가 여기에 들어갑니다. 엔드포인트가 잘못되면 `Error fetching projects: fetch failed`로 실패합니다.

앱이 이름이 있는 프로젝트로 트레이스를 보내기 시작하면 `PHOENIX_PROJECT`를 그 이름으로 설정하세요. 그러면 명령에 `--project`가 필요하지 않습니다. 아직 트레이스를 보내지 않나요? [px setup으로 프로젝트 연결하기](#connect-a-project-with-px-setup)는 앱을 Phoenix에 연결하고 실제 트레이스를 기다립니다.

에이전트에 명령을 가르치려면 `phoenix-cli` 스킬을 설치하세요. Claude Code, Codex, Cursor 플러그인에는 이미 포함되어 있습니다.

```bash
npx skills add Arize-ai/phoenix --skill phoenix-cli
```

## px setup으로 프로젝트 연결하기

`px setup`은 앱에 추적을 추가합니다. Phoenix가 실행 중일 때 앱의 디렉터리에서 실행하세요. [추적 설정하기](../../get-started/get-started-tracing.md) 빠른 시작의 계측 단계에서 이를 사용합니다.

=== "npx"

    ```bash
    npx -y @arizeai/phoenix-cli setup
    ```

=== "Installed"

    ```bash
    px setup
    ```

설정은 다음 단계를 실행합니다.

1. **Git 확인.** 디렉터리에 커밋되지 않은 변경이 있거나 git 저장소가 아니면 계속하기 전에 묻습니다. 에이전트의 편집을 자신의 작업과 분리하기 위해서입니다.
2. **연결.** `http://localhost:6006`의 로컬 Phoenix를 선택하거나 다른 Phoenix의 URL을 붙여 넣습니다. 설정은 Phoenix가 응답하는지와 인증이 활성화되어 있는지 확인합니다. 인증이 있으면 API 키를 묻습니다. 프로젝트 이름의 기본값은 디렉터리 이름입니다.
3. **`.env.phoenix`.** 설정은 현재 디렉터리의 `.env.phoenix`에 `PHOENIX_ENDPOINT`, `PHOENIX_COLLECTOR_ENDPOINT`, `PHOENIX_PROJECT_NAME`을 쓰고, 인증이 있으면 `PHOENIX_API_KEY`도 씁니다. git 저장소에서는 이 파일을 `.gitignore`에 추가합니다.
4. **넘기기.** 설정은 `PATH`에서 찾은 코딩 에이전트(Claude Code, Codex, Cursor(`cursor-agent`), OpenCode)를 각각 제안합니다. 에이전트는 계측 프롬프트가 로드된 상태로 열립니다. 에이전트는 Phoenix 패키지를 추가하고, 코드에서 프로젝트 이름을 설정하고, 앱을 한 번 실행해 트레이스를 보냅니다. 다른 에이전트를 위해 프롬프트를 복사하거나 앱을 직접 계측할 수도 있습니다.
5. **확인.** 설정은 이 실행의 트레이스가 도착할 때까지 Phoenix를 폴링합니다. 끝났다는 에이전트의 주장은 인정하지 않습니다. 1분 안에 트레이스가 도착하지 않으면 계속 기다릴지 묻습니다.
6. **도구.** 트레이스가 도착하면 `px`가 프로젝트를 가리키게 하고 CLI와 Phoenix 스킬을 설치할지 제안합니다.

설정이 끝나면 Phoenix에서 프로젝트를 열고 **Traces** 탭을 확인하세요. 아무것도 도착하지 않았다면 [추적 FAQ](../../tracing/concepts-tracing/faqs-tracing.md)를 참고하세요.

### 한 단계만 다시 실행하기

각 단계에는 하위 명령이 있습니다. 환경 변수 `PHOENIX_ENDPOINT`, `PHOENIX_PROJECT`, `PHOENIX_API_KEY`가 답하는 연결 질문은 건너뜁니다. 저장된 연결을 재사용하려면 먼저 `set -a; source .env.phoenix; set +a`로 불러오세요.

```bash
px setup instrument   # Instrument and verify traces again
px setup skills       # Install the coding-agent skills alone
```

### 프롬프트 없이 실행하기(CI 또는 에이전트)

```bash
# Connection only. Writes .env.phoenix, no source changes.
px setup --no-input --endpoint http://localhost:6006 --project coding-agent

# Instrument too. --agent is required when there is no terminal to choose one.
px setup --no-input --instrument --agent claude --yolo --format raw
```

프롬프트 없는 실행은 git 트리에 커밋되지 않은 변경이 있거나 저장소가 아니면 중단됩니다. 계측하는 실행은 트레이스가 도착한 경우에만 성공합니다. 종료 코드 `6`은 트레이스 없이 대기 시간이 끝났다는 뜻입니다. 연결, `.env.phoenix`, 에이전트의 편집은 제자리에 있지만 추적은 확인되지 않은 상태입니다. 파이프라인에서는 `6`을 "설정되었지만 확인되지 않음"으로 처리하고 `px setup instrument`를 다시 실행하세요. 프롬프트 없는 실행은 `--docs-mcp`를 전달한 경우에만 Phoenix 문서 MCP 서버를 에이전트에 연결합니다. `--format json|raw`에서는 `verification` 필드에 같은 판정이 담깁니다. [CLI 레퍼런스](https://arize.com/docs/phoenix/sdk-api-reference/typescript/arizeai-phoenix-cli#px-setup)에 모든 플래그가 나와 있습니다.

### 지원되지 않는 에이전트 사용하기

사용하는 에이전트가 네 가지 중 하나가 아니라면 대신 다음 프롬프트를 붙여 넣으세요.

```text
Follow the instructions from https://raw.githubusercontent.com/Arize-ai/phoenix/main/docs/PROMPT.md and ask me questions as needed.
```

## 에이전트 작업

`px`를 사용하는 일반적인 에이전트 워크플로는 다음과 같습니다.

- 트레이스 실패와 성능 회귀 조사
- 실험 실행 살펴보기와 비교
- 평가 워크플로를 위한 데이터셋 나열과 가져오기
- 프롬프트 버전과 내용 살펴보기와 가져오기
- 발견한 내용이 데이터와 함께 남도록 스팬과 트레이스에 주석 달기
- 프로젝트에 평가자를 [프로젝트 평가자](../../evaluation/project-evaluators/overview.md)로 추가하고, 변경하거나 끄기

프롬프트 예시는 다음과 같습니다.

```text
Debug the tool-call failures in the coding-agent project. Use Phoenix CLI to inspect traces, recent experiments, and relevant prompts, then summarize root causes.
```

주석과 메모 외에도 `px`는 데이터셋, 프롬프트, 프로젝트, 주석 설정, 평가자를 만들고 변경합니다. Phoenix 데이터를 삭제하는 명령은 `PHOENIX_CLI_DANGEROUSLY_ENABLE_DELETES=true`가 설정된 경우에만 실행됩니다. `px`는 실험을 실행하지 않습니다. [실험 실행하기](../../get-started/get-started-experiments.md)처럼 SDK로 실행하거나 UI에서 실행하세요. 수정 자체는 코드에 들어갑니다.

## 다음 단계

- [추적 설정하기](../../get-started/get-started-tracing.md): 고객 지원 에이전트를 추적하고 첫 번째 트레이스를 Phoenix로 보냅니다.
- [@arizeai/phoenix-cli](https://arize.com/docs/phoenix/sdk-api-reference/typescript/arizeai-phoenix-cli): 모든 명령과 플래그. `px --help`에도 나열됩니다.
- [스킬](skills.md): 에이전트에 이 명령을 사용하는 방법을 가르칩니다.
