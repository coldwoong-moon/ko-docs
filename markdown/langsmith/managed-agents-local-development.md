<!-- 원문: https://docs.langchain.com/langsmith/python/managed-agents-local-development | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# LangSmith Studio로 로컬에서 개발하기

mda dev와 LangSmith Studio로 LangSmith Managed Agent를 로컬에서 실행하고 테스트합니다.

`mda dev`는 LangSmith Managed Agents 프로젝트를 컴파일해 로컬 Agent Server에서 실행합니다. 또한 [LangSmith Studio](studio.md)를 열어 배포하기 전에 에이전트와 상호작용하고 동작을 살펴볼 수 있게 합니다.

!!! note

    LangSmith Managed Agents는 [LangSmith Cloud](cloud.md), [Bring Your Own Cloud (BYOC)](byoc.md), [셀프 호스팅 LangSmith v0.18 이상](managed-agents-deploy.md#select-a-self-hosted-instance)에서 [베타](release-stages.md)로 제공됩니다. BYOC에는 Managed Agents CLI와 SDK v0.10 이상을, 셀프 호스팅에는 v0.11 이상을 사용하세요.

## 로컬 Studio 시작하기

프로젝트 의존성을 설치하고 모델 제공업체 자격 증명을 `.env`에 추가합니다.

Python 프로젝트에는 [`uv`](https://docs.astral.sh/uv/)도 필요합니다.

프로젝트 루트에서 다음을 실행합니다.

```bash
uv run mda dev
```

CLI가 로컬 서버와 Studio URL을 출력하고 브라우저에서 Studio를 엽니다. Studio에서 메시지를 보내 모델 응답, 도구 호출, 상태, 인터럽트를 살펴보세요.

`mda dev`는 프로젝트 소스를 감시합니다. 기본적으로 `mda dev`는 소스 코드를 편집하면 에이전트를 다시 빌드하고 다시 로드합니다. 자동 재빌드와 다시 로드를 비활성화하려면 --no-reload를 전달하세요.

## `mda dev`가 하는 일

`mda dev`:

1. 프로젝트의 유효성을 검사하고 `.mda/dev`로 컴파일합니다.
2. 프로젝트의 `.env`를 로컬 빌드로 복사하고, 필요하면 로컬 전용 신원 구성을 추가합니다.
3. 지침, 스킬, 메모리를 위한 로컬 [Context Hub](managed-agents-context-hub.md) 모의 객체를 만듭니다.
4. 언어별 LangGraph 개발 서버를 시작합니다.
5. Studio에서 에이전트를 엽니다.

로컬 개발은 호스팅된 배포를 만들거나 업데이트하지 않습니다.

## 로컬 실행 추적하기

`mda dev`는 에이전트의 **Local** 환경으로 트레이스를 보냅니다. 프로젝트 이름은 `{name}-local`이며, `define_deep_agent` 또는 `defineDeepAgent`에 전달한 `name`에서 가져옵니다.

에이전트 레코드가 생기기 전까지 LangSmith는 이 트레이스를 거부합니다. 이 레코드는 [`mda deploy`](managed-agents-deploy.md)가 만듭니다. `mda dev`만으로는 만들어지지 않습니다.

로컬 트레이스에 의존하기 전에 UI나 API에서 같은 식별자로 [에이전트를 한 번 만들거나](create-an-agent.md) `mda deploy`를 한 번 실행하세요. 트레이스가 거부되는 동안에도 Studio 채팅은 동작합니다.

## 로컬 서버 구성하기

| 플래그 | 용도 |
| --- | --- |
| `--port PORT` | 로컬 서버 포트를 설정합니다. |
| `--hostname HOSTNAME` | 서버가 수신 대기할 호스트 이름을 설정합니다. |
| `--no-browser` | Studio를 자동으로 열지 않고 서버를 시작합니다. |
| `--no-reload` | LangGraph 개발 서버의 핫 리로드를 비활성화합니다. |
| `--no-schedules` | 로컬 서버에 프로젝트의 스케줄을 만들지 않습니다. |

명령의 모든 세부 사항은 [`mda dev` CLI 레퍼런스](managed-agents-cli.md#develop-locally)를 참고하세요.

## 로컬 동작 이해하기

`mda dev`는 테스트를 쉽게 하기 위해 로컬 기본값을 사용합니다.

- 에이전트가 신원(identity)을 사용하면 Studio가 로컬 테스트 사용자를 자동으로 제공합니다.
- 구성된 샌드박스를 사용할 수 없으면 에이전트는 대신 임시 로컬 폴더를 사용합니다. CLI가 폴더 경로를 출력합니다.
- [스케줄](managed-agents-schedules.md)은 Python 프로젝트에서 로컬로 실행됩니다. `mda dev`는 `schedules/`의 각 스케줄에 대해 로컬 서버에 크론 작업을 만들므로, 예약된 실행이 배포에서와 같이 시작됩니다. 반복 작업을 하는 동안 이를 멈추려면 `--no-schedules`를 전달하세요. TypeScript 개발 서버는 스케줄을 실행하지 않습니다. `mda dev`는 시작할 때 각 스케줄을 나열하고 로컬에서는 활성화되지 않는다고 경고합니다. [로컬에서 스케줄 테스트하기](managed-agents-schedules.md#test-schedules-locally)를 참고하세요.

이 기본값은 배포된 에이전트와 다릅니다. 프로덕션에서 에이전트를 사용하기 전에 개발용 배포에서 신원과 샌드박스 동작을 테스트하세요.
