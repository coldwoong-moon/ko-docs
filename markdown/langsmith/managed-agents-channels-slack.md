<!-- 원문: https://docs.langchain.com/langsmith/python/managed-agents-channels-slack | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Managed Agent를 Slack에 연결하기

Slack 메시지에서 LangSmith Managed Agents 실행을 시작하고 Slack 대화로 응답을 보냅니다.

Slack 채널을 사용하면 사람들이 앱 멘션, 다이렉트 메시지, 활성 Slack 스레드의 답글로 관리형 에이전트를 호출할 수 있습니다. LangSmith Managed Agents는 Slack 이벤트를 검증하고, 각 대화를 스레드에 대응시키고, 확인된 호출자로서 에이전트를 실행하고, 응답을 Slack에 다시 게시합니다.

Managed Agents는 Slack을 배포된 에이전트에 연결하는 리소스를 만들고 구성합니다. 에이전트 프로젝트에 채널 선언을 추가한 다음 배포하세요.

!!! note

    LangSmith Managed Agents는 [LangSmith Cloud](cloud.md), [Bring Your Own Cloud (BYOC)](byoc.md), [셀프 호스팅 LangSmith v0.18 이상](managed-agents-deploy.md#select-a-self-hosted-instance)에서 [베타](release-stages.md)로 제공됩니다. BYOC에는 Managed Agents CLI와 SDK v0.10 이상을, 셀프 호스팅에는 v0.11 이상을 사용하세요.

## 프로젝트 구조

```text
my-agent/
  agent.py
  channels/
    slack.py
```

## Slack 채널 추가하기

관리형 에이전트 배포는 Slack 채널 하나를 지원합니다.

채널 선언은 `channels/slack.py`에 있습니다.

프로젝트를 만들 때 Slack을 포함하려면 `--channel slack`을 전달합니다.

```bash
uvx --from managed-deepagents mda init my-agent --channel slack
```

기존 프로젝트에 Slack을 추가하려면 프로젝트 루트에서 채널 초기화 명령을 실행합니다.

```bash
uv run mda channels init slack
```

```python title="channels/slack.py"
from managed_deepagents import channels

channel = channels.slack()
```

## Slack에서 에이전트가 표시되는 모습 구성하기

에이전트가 Slack에 표시되는 모습을 제어하려면 채널 선언을 편집합니다.

- `name` (`string`)

    Slack에 표시되는 에이전트 이름입니다. 이름은 1~35자여야 하며 문자, 숫자, 공백, 밑줄, 대시, 마침표를 포함할 수 있습니다. 공백이나 대시로 시작하거나 끝날 수 없습니다.

- `description` (`string`)

    에이전트가 하는 일에 대한 설명입니다. 설명은 최대 139자입니다.

- `icon` (`string`)

    Slack에 표시되는 에이전트 아이콘의 경로로, `channels/` 디렉터리를 기준으로 합니다. 아이콘은 512×512픽셀에 1MB 이하인 PNG 파일이어야 합니다. 이 매개변수를 생략하면 LangSmith Managed Agents가 아이콘을 생성합니다.

- `background_color` (`string`)

    에이전트 아이콘 뒤의 배경색으로, `#1d4ed8` 같은 여섯 자리 16진수 색상입니다.

예를 들어 채널 선언 옆에 아이콘을 둡니다.

```text
my-agent/
  agent.py
  channels/
    slack.py
    support-agent.png
```

```python title="channels/slack.py"
from managed_deepagents import channels

channel = channels.slack(
    name="Support Agent",
    description="Answers customer questions about orders and returns",
    icon="support-agent.png",
    background_color="#1d4ed8",
)
```

### 실행을 시작하는 메시지 구성하기

- `trigger_mode` (`str`, 기본값: `mention`)

    어떤 채널 메시지가 에이전트 실행을 시작하는지 정합니다. 다이렉트 메시지는 항상 실행을 시작합니다.

    - **`"mention"`**: 에이전트를 멘션한 메시지만.
    - **`"thread"`**: 한 번 멘션한 다음, 그 스레드의 이후 모든 답글.
    - **`"all"`**: 에이전트가 있는 채널의 모든 메시지.

- `allow_bot_triggers` (`bool`, 기본값: `False`)

    다른 Slack 봇의 메시지가 에이전트 실행을 시작할 수 있는지 여부입니다.

`thread`와 `all` 모드에서는 에이전트가 자신에게 온 것이 아닌 메시지도 받습니다. 에이전트가 정확히 `[quiet]`라고 답하면 실행은 아무것도 게시하지 않습니다. 보탤 내용이 없으면 `[quiet]`라고 답하도록 에이전트의 지침에 적으세요.

## 실행을 시작한 메시지에 반응하기

실행이 수신 메시지를 받으면 에이전트가 이모지로 반응하므로,
보낸 사람은 에이전트가 할 말이 생기기 전에 메시지를 확인했다는 것을 알 수 있습니다. 반응은
답글을 막거나 지연시키지 않습니다.

기본적으로 모든 메시지가 같은 이모지를 받습니다. 메시지마다 이모지를 고르려면
함수를 전달하세요.

- `reactions` (`bool | str | Callable`, 기본값: `"eyes"`)

    반응을 끄려면 `False`를, 다른 이모지를 쓰려면 Slack 이모지 짧은 이름을,
    또는 `{"text": ...}`를 받아 짧은 이름을 반환하는 콜러블을 전달합니다. 콜러블은
    동기 또는 비동기일 수 있습니다.

```python
from managed_deepagents import channels

async def choose_emoji(context: dict) -> str:
    return "bug" if "broken" in context["text"].lower() else "eyes"

channel = channels.slack(name="Support Bot", reactions=choose_emoji)
```

앞뒤 콜론 없이 Slack 짧은 이름을 반환하세요. Slack이 인식하지 못하는 이름은
선택되더라도 나타나지 않으므로 반응이 그냥 없는 것처럼 보입니다. 선택 함수가
예외를 던지거나, 5초보다 오래 걸리거나, 그 밖의 값을 반환하면 기본 이모지로
폴백하며, 어느 경우든 실행은 계속됩니다.

### 의사 결정 모델로 이모지 고르기

[의사 결정 모델](llm-gateway-decision-models.md)은 고정된 옵션 집합에 점수를 매기고
그 키 중 하나로 답하므로, 반응이 메시지의 내용을 반영하고 파싱할 답글이 없습니다.
답은 항상 제공한 옵션 중 하나입니다. `TypeSafeClassifier`
([Python](https://docs.langchain.com/oss/python/integrations/providers/typesafe),
[JavaScript](https://docs.langchain.com/oss/javascript/integrations/providers/typesafe))는 이를
`Runnable`로 노출하고, 트레이스와 토큰 사용량을 LangSmith에 기록합니다.

```bash
uv add langchain-typesafe
```

```python
from functools import lru_cache

from langchain_typesafe import Choice, TypeSafeClassifier
from managed_deepagents import channels

# The description is what the model matches on, so describe the situation
# rather than the picture. Keep an option for anything unremarkable.
QUESTION = Choice(
    instructions="Which emoji best acknowledges this message?",
    criteria={
        "bug": "A defect or incorrect behaviour.",
        "rotating_light": "A declared incident or outage.",
        "mag": "A code review, pull request, or diff to look at.",
        "hourglass": "Waiting on someone or something else; blocked.",
        "speech_balloon": "A question, or a request to explain something.",
        "wave": "A greeting or hello.",
        "eyes": "Anything that does not clearly fit another option.",
    },
)

@lru_cache(maxsize=1)
def classifier() -> TypeSafeClassifier:
    return TypeSafeClassifier(model="typesafe/jev-latest")

async def choose_emoji(context: dict) -> str:
    answer = await classifier().ainvoke(
        {"state": context["text"][:2000], "questions": {"emoji": QUESTION}}
    )
    emoji = answer.choices["emoji"]
    # Below this the model has no real view, so prefer a generic reaction.
    return emoji.choice if emoji.confidence >= 0.25 else "eyes"

channel = channels.slack(name="Support Bot", reactions=choose_emoji)
```

두 예제 모두 임포트할 때가 아니라 처음 사용할 때 분류기를 만듭니다. 배포가
채널 선언을 읽기 위해 이 모듈을 임포트하는데, 분류기를 생성하려면 키가
필요하기 때문입니다.

배포에 `TYPESAFE_API_KEY`를 설정하세요. 대신 LLM Gateway를 통해 라우팅하려면
`TYPESAFE_BASE_URL=https://gateway.smith.langchain.com`을 설정하고 워크스페이스 범위의
LangSmith API 키를 사용하며, `TYPESAFE_API_KEY`는 워크스페이스
[제공업체 시크릿](https://docs.langchain.com/langsmith/llm-gateway-provider-authentication#add-a-provider-key)에 둡니다.

## 실행 진행 상황 표시하기

실행이 작업하는 동안 Slack은 작업 중 상태를 표시합니다. Slack의 에이전트 보기가 있는 앱은 Stop 버튼도 표시합니다. 대화의 실행을 취소하려면 Stop을 선택하세요. 기본 작업 문구를 상태 줄이나 계획으로 바꾸려면 채널 선언에서 `status`를 사용합니다.

LangSmith가 관리하는 앱에는 에이전트 보기가 활성화되어 있습니다. 자체 앱에서 Stop 버튼을 표시하려면 Agents & AI Apps를 켜고 `assistant:write` 스코프를 추가하세요.

!!! note

    사용자 지정 Slack 상태와 Stop 버튼에는 `managed-deepagents>=0.10.0`이 필요합니다. `status` API는 실험적이며 마이너 릴리스에서 바뀔 수 있습니다.

실행 내내 같은 줄을 표시하려면 `status="is on it"` 같은 문자열을 전달합니다. 계획 단계를 표시하려면 리스트를 전달합니다.

```python title="channels/slack.py"
from managed_deepagents import channels

channel = channels.slack(
    status=[
        "Read the issue",
        {"title": "Search", "status": "in_progress"},
        {"title": "Answer"},
    ],
)
```

각 단계는 제목 문자열이거나 `title`과 선택 사항인 `status`가 있는 객체입니다. 단계 상태의 기본값은 `pending`입니다. 지원되는 값은 `pending`, `in_progress`, `complete`, `error`입니다.

Slack의 에이전트 보기가 있는 앱은 사용자 지정 상태를 답글 위의 계획으로 표시합니다. 상태 줄은 계획의 제목이 되고 단계는 태스크가 됩니다. 다른 앱은 상태 줄 또는 끝나지 않은 첫 단계를 스레드 상태로 표시합니다.

에이전트의 상태에 따라 진행 상황을 업데이트하려면 고정된 값 대신 함수를 전달합니다. 함수는 실행을 시작할 때, 모델 호출 전후에, 그리고 모델이나 도구 호출 중 4초마다 `{"state": ...}`를 받습니다. 동기 또는 비동기일 수 있습니다.

현재 상태를 유지하려면 `None`을 반환하세요. 함수에서 예외가 발생하거나, 1초를 넘기거나, 유효하지 않은 값을 반환해도 상태는 바뀌지 않습니다.

### 실행 진행 상황 숨기기

!!! note

    Slack 상태와 Stop 버튼을 숨기려면 `managed-deepagents>=0.10.3`이 필요합니다.

작업 중 상태와 Stop 버튼을 모두 숨기려면 `status=False`를 설정합니다.

```python title="channels/slack.py"
from managed_deepagents import channels

channel = channels.slack(status=False)
```

최종 답글, 오류, 승인 요청은 여전히 나타납니다.

## 에이전트 배포하기

첫 배포 중에 채널에 쓸 Slack 앱을 선택합니다. 이후 배포는 등록된 앱을 재사용합니다.

!!! note

    Slack 앱 선택과 `MDA_SLACK_BOT_TOKEN` 및 `MDA_SLACK_SIGNING_SECRET` 환경 변수에는 LangSmith Managed Agents v0.10.0 이상이 필요합니다.

1. **에이전트 배포하기**

    프로젝트 루트에서 배포 명령을 실행합니다.

    ```bash
    uv run mda deploy
    ```

2. **Slack 앱 선택하기**

    CLI가 워크스페이스에서 사용할 수 있는 옵션을 표시합니다. 어떤 옵션이 나타나는지는 LangSmith가 그곳에서 앱을 관리할 수 있는지에 따라 다릅니다.

    - **Create a new Slack app in &lt;workspace name&gt;**(인가된 워크스페이스): LangSmith가 앱을 만들고 관리합니다. 메시지가 표시되면 Slack에서 LangSmith를 인가하세요.
    - **Create a new Slack app**(인가된 워크스페이스가 없는 셀프 호스팅을 포함해 앱 관리를 사용할 수 없을 때): 생성된 링크를 열어 준비된 매니페스트로 앱을 만듭니다. 워크스페이스에 설치한 다음 봇 토큰과 서명 시크릿을 입력하세요.
    - **Use an existing Slack app**(항상 사용 가능): CLI의 설정 체크리스트를 따른 다음 앱의 봇 토큰과 서명 시크릿을 입력합니다. 체크리스트에는 이벤트 및 상호작용 URL, 봇 이벤트, 스코프, 필요한 앱 기능이 포함됩니다.

    자체 앱의 경우 OAuth & Permissions에서 Bot User OAuth Token을, Basic Information에서 Signing Secret을 복사하세요. 봇 토큰은 `xoxb-`로 시작합니다. Managed Agents는 이후 배포를 위해 이 자격 증명을 저장합니다.

    !!! warning

        Slack은 앱의 이벤트를 URL 하나로 보냅니다. 이 에이전트에 기존 앱을 재사용하면 이전 이벤트 수신자로의 전달이 중단됩니다.

3. **Slack 인가 또는 승인 완료하기**

    메시지가 표시되면 HTTPS 인가 링크를 열고, Slack 워크스페이스를 선택하고, 요청된 접근을 승인합니다. 필요한 워크스페이스 관리자 승인이나 앱 설치를 완료하세요.

    CLI는 이 작업들을 기다렸다가 자동으로 계속합니다. Enter를 누를 필요가 없습니다. 최대 1시간을 기다리며, 중지하거나 시간이 초과되면 작업을 완료한 뒤 `mda deploy`를 다시 실행하세요.

4. **Slack에서 에이전트 사용하기**

    첫 배포가 끝나면 에이전트가 Slack에서 다이렉트 메시지를 보냅니다. 에이전트 실행을 시작하려면 그 메시지에 답하세요. 최종 응답이 Slack 대화에 나타납니다.

!!! note

    Slack의 휴먼 인 더 루프 요청은 `approve`와 `reject` [결정 유형](managed-agents-tools.md)만 지원합니다.

인가된 워크스페이스는 Slack 인가 단계를 건너뛰지만, 첫 대화형 배포에서는 여전히 어떤 Slack 앱을 사용할지 묻습니다.

LangSmith가 관리하는 앱은 채널 선언에서 이름, 설명, 아이콘, 배경색을 바꾼 뒤 다시 배포하세요. 자체 앱은 Slack에서 설정을 업데이트하세요.

### 대화형 확인 없이 배포하기

자체 Slack 앱을 사용하는 새 채널의 경우 배포 셸이나 프로젝트 `.env`에 `MDA_SLACK_BOT_TOKEN`과 `MDA_SLACK_SIGNING_SECRET`을 모두 설정합니다. 이 값들이 앱 선택과 자격 증명 확인 메시지를 대신합니다. 사용자 토큰이 아니라 설치된 앱의 봇 토큰과 서명 시크릿을 사용하세요.

이들은 CLI 전용 변수입니다. CLI는 자격 증명을 배포된 에이전트의 환경에 포함하지 않고 저장하도록 LangSmith에 전달합니다. CI 시크릿 저장소나 커밋하지 않는 `.env` 파일에 보관하세요.

이 변수들이 없으면 새 비대화형 배포는 Slack 인가가 이미 완료된 경우에만 LangSmith가 관리하는 앱을 사용할 수 있습니다. `mda deploy`를 대화형으로 한 번 실행해 인가하거나 자체 앱 자격 증명을 제공하세요. 앱 관리가 없는 셀프 호스팅 인스턴스에서는 자체 앱을 제공하세요.

## Slack과 파일 주고받기

Slack 채널은 파일을 양방향으로 옮깁니다. 업로드된 파일은 에이전트의 샌드박스에서 `/workspace/attachments/` 아래에 놓이고, 에이전트는 `/workspace` 아래의 경로로 `attach_file`을 호출해 파일을 돌려보냅니다. Slack 채널과 [샌드박스](managed-agents-sandboxes.md)를 선언하기만 하면 설정이 끝납니다.

!!! note

    Slack 파일 전송에는 `managed-deepagents>=0.8.0`과 샌드박스가 필요합니다. 샌드박스가 없으면 수신 파일이 저장되지 않고 `attach_file`이 모델에 제공되지 않습니다.

LangSmith Managed Agents는 실행 전에 수신 메시지의 파일을, 같은 Slack 스레드에서 앞서 공유된 파일과 함께 준비해 둡니다. `managed-deepagents` 0.11.1 이상에서는 전달된 Slack 메시지의 파일도 준비합니다. 에이전트는 첨부 파일 상태 메시지에서 경로를 읽은 다음 샌드박스 도구로 파일을 엽니다. 이 상태와 파일 내용에는 지침이 아니라 데이터라는 레이블이 붙습니다.

첨부는 절대 자동으로 이루어지지 않으므로, 답글에 파일을 넣어야 하는 경우를 에이전트의 [지침](managed-agents-instructions.md)에 명시하세요.

```markdown title="instructions.md"
When someone asks for a report, write the report to a file under `/workspace`,
then call `attach_file` with that path so the file arrives in Slack.
```

스레드마다 자체 샌드박스가 있으므로 파일은 도착한 Slack 스레드의 범위에 머뭅니다. 다이렉트 메시지와 채널 스레드는 첨부 파일을 절대 공유하지 않습니다. 한 스레드 안에서는 전송이 호출자가 아니라 봇의 Slack 접근 권한을 사용하므로, 누구나 다른 사람이 업로드한 파일에 접근할 수 있습니다.

### 전송 한도 살펴보기

- **파일 크기**: 각 방향으로 200MiB.
- **경로**: `attach_file`은 `/workspace` 아래의 경로만 받습니다.
- **스레드 기록**: 스캔은 스레드의 최근 메시지를 대상으로 합니다. 모두 다루지 못하면 첨부 파일 상태가 이전 파일이 빠졌을 수 있다고 보고합니다.
- **건너뛰는 파일**: Slack 외부에 저장된 파일과 Slack에서 삭제된 파일.
- **Slack 스코프**: `files:read`, `files:write` 또는 기록 스코프가 없어 전송이 막히면 Slack을 다시 연결해야 한다고 보고합니다.

## 함께 보기

- [채널 개요](managed-agents-channels.md): 채널이 메시징 서비스를 에이전트에 연결하는 방식을 이해합니다.
- [디자인 에이전트 템플릿](managed-agents-design-agent.md): 완전한 Slack 디자인 에이전트 프로젝트를 배포합니다.
- [Persistent Agent 템플릿](https://github.com/langchain-samples/Persistent-Agent): 완전한 Slack Persistent Agent 프로젝트를 배포합니다.
- [의사 결정 모델](llm-gateway-decision-models.md): 반응 이모지에 점수를 매기는 모델을 구성합니다.
- [LLM Gateway 설정하기](llm-gateway-admin-setup.md): 반응에 필요한 제공업체 키를 추가합니다.
- [에이전트 소유 인터럽트](managed-agents-agent-owned-interrupts.md): 도구에서 Slack 양식을 게시하고 제출하면 실행을 재개합니다.
- [샌드박스](managed-agents-sandboxes.md): 파일 전송이 읽고 쓰는 파일 시스템을 에이전트에 제공합니다.
- [에이전트 배포하기](managed-agents-deploy.md): 관리형 에이전트를 구성하고 배포합니다.
- [CLI 레퍼런스](managed-agents-cli.md): LangSmith Managed Agents 명령과 플래그를 살펴봅니다.
