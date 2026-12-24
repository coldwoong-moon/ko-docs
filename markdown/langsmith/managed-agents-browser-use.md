<!-- 원문: https://docs.langchain.com/langsmith/python/managed-agents-browser-use | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 브라우저 사용

관리형 에이전트의 브라우저 공유, 웹사이트 로그인, 사람에게 넘기기를 구성합니다.

관리형 에이전트에 브라우저를 제공하면 식당 예약처럼 공개 API가 없는 웹사이트에서 작업하거나, 여러 사이트의 링크를 따라가며 주제를 조사하거나, 코드를 변경한 뒤 UI로 앱을 테스트할 수 있습니다. 에이전트는 탐색하고, 클릭하고, 양식을 채우고, 결과를 살펴볼 수 있습니다. 브라우저와 그 도구는 LangSmith Managed Agents가 관리합니다.

작업을 지원하는 직접 API가 있으면 그 API를 사용하세요. 사용자의 연결된 계정으로 API 호출을 인증하려면 [연결](managed-agents-connections.md)을 참고하세요. 브라우저 선택과 오픈 소스 설정은 [Deep Agents로 브라우저 사용하기](https://docs.langchain.com/oss/python/deepagents/browser-use)를 참고하세요.

## 브라우저 선언하기

[프로젝트 루트](managed-agents-project-structure.md)에서 `browser`라는 이름으로 내보냅니다.

```python title="browser.py"
from managed_deepagents import define_browser

browser = define_browser(
    scope="thread",
    idle_ttl_seconds=600,
)
```

CLI가 이 루트 파일을 찾습니다. 선언을 `browser/`나 `sandbox/` 안에 넣지 마세요. 그 위치에서는 브라우저 지원이 활성화되지 않습니다.

| 옵션 | 기본값 | 설명 |
| --- | --- | --- |
| `scope` | `"thread"` | 한 스레드 안에서 또는 로그인한 사용자의 여러 스레드에 걸쳐 브라우저를 공유합니다 |
| `idle_ttl_seconds` | `600` | 브라우저가 멈추기까지의 비활성 시간(초)입니다. `60`부터 `86400`까지 받습니다 |

## 범위 선택하기

| 범위 | 브라우저 상태 | 용도 |
| --- | --- | --- |
| `"thread"`(기본값) | 대화마다 브라우저 하나. 권한이 있는 참여자가 여러 턴에 걸쳐 공유합니다 | 한 대화의 여러 턴에 걸쳐 웹 앱 변경 테스트 |
| `"user"` | 인증된 사람마다 브라우저 하나. 스레드마다 별도의 창을 쓰고 쿠키와 로그인을 공유합니다 | 여러 대화에서 웹사이트 로그인 재사용 |

스레드 범위에서는 새 대화가 다른 스레드의 쿠키나 로그인 없이 시작됩니다. 예를 들어 테스트 계정으로 웹 앱에 로그인한 다음, 같은 스레드에서 변경을 반복하는 동안 탭과 로그인을 재사용할 수 있습니다. 별도의 앱 테스트 대화는 격리된 브라우저를 받습니다. 다른 스레드를 시작해도 이전 브라우저는 삭제되지 않습니다.

사용자 범위를 쓰려면 선언을 변경합니다.

```python title="browser.py"
from managed_deepagents import define_browser

browser = define_browser(scope="user", idle_ttl_seconds=600)
```

예를 들어 한 대화에서 예약 사이트에 로그인한 다음 새 스레드에서 또 다른 예약을 요청할 수 있습니다. 같은 사용자의 새 창은 로그인을 재사용할 수 있습니다. 인증된 다른 사람은 다른 브라우저를 받습니다. 사용자 범위는 프롬프트에 있는 이름이 아니라 [검증된 호출자 신원](managed-agents-identity.md)을 따르며, 사람이 아닌 주체는 스레드 범위를 사용합니다.

공유된 로그인 상태는 계정 격리가 아닙니다. 로그아웃하거나 계정을 전환하면 그 사람의 다른 스레드에 영향을 줄 수 있습니다. 여러 대화에 걸친 구매와 예약은 서로 조율하세요. 실행이 끝나면 로그인이 아니라 클라이언트가 해제되고, 유휴 타임아웃은 로그아웃하는 것이 아니라 브라우저를 멈춥니다. 웹사이트의 만료나 브라우저 교체로 저장된 상태가 무효화될 수도 있습니다.

## 브라우저 네트워크 접근 제한하기

브라우저 허용 목록은 대상을 제한해 의도하지 않은 사이트로 데이터를 보낼 위험을 줄입니다.

!!! note

    브라우저 허용 목록에는 `managed-deepagents>=0.10.4`가 필요합니다.

루트 브라우저 선언에 비어 있지 않은 호스트 목록을 설정합니다.

```python title="browser.py"
from managed_deepagents import define_browser

browser = define_browser(allow_list=["portal.vendor.com"])
```

로그인, 리디렉션, 페이지 리소스에 필요한 호스트를 포함하세요.

호스트 이름은 모든 포트를 허용합니다. 포트와 와일드카드는 [샌드박스 프록시 패턴 구문](sandbox-auth-proxy.md#pattern-syntax)을 참고하세요.

![브라우저 샌드박스 프록시가 공급업체 포털은 허용하고 목록에 없는 사이트는 거부하는 모습](../../langsmith/img/managed-agents-browser-allow-list-light.png.webp)

[조직 수준의 제한된 송신](sandbox-auth-proxy.md#organization-level-restricted-egress)은 브라우저의 허용 목록을 대체합니다. 조직 정책에 있는 호스트만 허용됩니다.

## 브라우저 도구

브라우저가 정의되면 LangSmith Managed Agents가 다음 도구를 자동으로 포함합니다.

| 도구 | 하는 일 |
| --- | --- |
| `browser_snapshot` | 활성 페이지의 접근성 트리를 읽고 상호작용에 쓸 요소 ID를 지정합니다 |
| `browser_run` | JavaScript나 스냅샷 ID에 대한 동작 묶음으로 탐색하고 상호작용합니다 |
| `browser_screenshot` | 페이지를 캡처합니다. 선택 사항인 절대 경로 `path`를 주면 이미지를 에이전트의 파일 시스템에 저장합니다 |
| `browser_handoff` | 로그인, CAPTCHA, 2단계 인증을 위해 사람에게 창의 제어권을 넘깁니다 |
| `browser_record` | 브라우저 탭의 MP4 녹화를 시작하거나 중지하고 에이전트의 샌드박스에 저장합니다 |

페이지를 이동했거나 요소 ID가 오래되면 새 스냅샷을 찍으세요. 탐색과 스크린샷 저장에는 에이전트 [샌드박스](managed-agents-sandboxes.md)가 필요하지 않습니다. 샌드박스가 없으면 스크린샷 파일은 스레드 상태에 저장되며 에이전트의 파일 도구로 읽을 수 있습니다. 브라우저 녹화에는 샌드박스가 필요합니다.

## 브라우저 작업 녹화하기

`browser_record`는 에이전트의 브라우저 동작을 동영상으로 저장합니다. 작업 단계를 보여 주거나 UI 변경을 시연할 때 사용하세요.

!!! note

    브라우저 녹화에는 `managed-deepagents` 버전 0.10.0 이상과 파일을 저장할 에이전트 샌드박스가 필요합니다.

에이전트에게 작업을 녹화해 달라고 요청하세요. 에이전트는 `action="start"`로 `browser_record`를 호출하고, 브라우저 동작을 수행한 다음, `action="stop"`으로 다시 호출합니다. 두 호출 모두 `/workspace/recordings/demo.mp4` 같은 절대 경로 `path`를 선택적으로 받습니다.

도구는 H.264 MP4와 JSON 타임라인을 나란히 저장합니다. 경로가 없으면 `/workspace/recordings/` 아래에 저장합니다. 결과에는 첫 프레임과 마지막 프레임이 포함됩니다.

녹화는 1280 × 800 뷰포트를 사용합니다. 호출 사이의 멈춤은 최대 1.5초로 재생됩니다. 녹화는 실행이 끝나거나, 에이전트가 브라우저를 사람에게 넘기거나, 5분이 지나면 중지되고 저장됩니다. 넘겨받은 동안 사람이 하는 동작은 녹화하지 않습니다.

!!! warning

    녹화에는 페이지 내용과 입력한 텍스트가 담깁니다. 비밀번호 필드는 가려지지만 다른 민감한 정보는 여전히 나타날 수 있습니다. 공유하기 전에 녹화를 검토하세요.

## 브라우저 넘기기

사람에게 넘기기를 사용하면 직접 로그인하거나 에이전트가 스스로 완료할 수 없는 페이지를 처리할 수 있습니다. 에이전트는 `browser_handoff(reason)`을 호출해 해당 스레드의 브라우저 창 제어권을 넘깁니다.

사용자 지정 클라이언트는 넘기기 아티팩트를 렌더링해 내장 브라우저나 브라우저 링크를 제공해야 합니다.

로그인을 완료하고 제어권을 돌려주려면 다음과 같이 합니다.

1. 에이전트에게 웹사이트 작업을 수행해 달라고 요청합니다. 로그인, CAPTCHA, 2단계 인증에 사람의 입력이 필요하면 에이전트가 이유를 설명하며 넘기기를 요청합니다.
2. 내장 브라우저를 사용하거나 클라이언트가 제공하는 브라우저 링크를 엽니다. Studio는 내장 브라우저와 새 탭에서 여는 옵션이 있는 **The agent needs you in the browser** 카드를 표시합니다. 자격 증명은 채팅이 아니라 웹사이트에 직접 입력하고, 필요한 인증 단계를 모두 완료하세요.
3. 마치면 브라우저 창에서 **Hand back**을 클릭합니다.
4. 에이전트는 제어권이 돌아왔다는 알림을 받습니다. 현재 페이지를 살펴 로그인에 성공했는지 확인한 다음 작업을 계속합니다.

![에이전트가 여행 웹사이트의 로그인을 사람에게 넘기고 제어권을 돌려받은 뒤 계속하는 과정을 보여 주는 움직이는 데모](../../langsmith/img/managed-agents-browser-handoff-demo.gif.webp)

*움직이는 브라우저 넘기기 데모: 웹사이트에서 로그인한 다음 제어권을 에이전트에 돌려줍니다.*

Studio에서는 넘기기 카드에 브라우저가 내장되고 언제 제어권을 가지고 있는지 표시됩니다. **Hand back**을 사용해 제어권을 에이전트에 돌려주세요.

![The agent needs you in the browser, 내장된 Hacker News 페이지, Hand back 컨트롤을 보여 주는 Studio 채팅](../../langsmith/img/managed-agents-studio-browser-handoff.png.webp)

*Studio의 브라우저 넘기기. Hacker News가 열려 있고 페이지 위에 Hand back 컨트롤이 있습니다.*

사람이 창을 제어하는 동안 에이전트의 브라우저 도구는 그 창에서 동작할 수 없습니다. 넘기기는 즉시 반환되므로 에이전트는 다른 작업을 할 수 있습니다. 링크는 15분 뒤에 만료됩니다. 만료되면 넘기기가 끝나지만, 웹사이트 작업이 완료되었다는 증거는 아닙니다.

제어권을 돌려주면 에이전트가 계속하라는 알림을 받습니다. 대화가 별도의 승인을 기다리고 있으면 그 승인을 먼저 완료하세요. 에이전트가 재개하지 않으면 새 메시지를 보내세요. 넘기기를 다시 요청하면 이전 링크가 대체됩니다.

!!! warning

    넘기기 링크를 비공개로 유지하세요. 유효한 링크를 가진 사람은 누구나 브라우저를 제어할 수 있습니다. 프롬프트, 채팅 메시지, 에이전트가 작성한 파일에 비밀번호를 저장하지 마세요. 넘겨받았을 때 직접 로그인하고, 에이전트가 나중에 살펴볼 수 있는 페이지 내용에 시크릿이 노출되지 않게 하세요. 브라우저 범위는 세션 재사용을 제어할 뿐 비밀번호 보관소가 아닙니다.

## 실행별로 브라우저 선택하기

[그래프 팩토리](managed-agents-agent-definition.md#select-configuration-per-run)에서 `browser`를 명시적으로 설정해 실행의 범위와 유휴 타임아웃을 선택합니다.

```python title="agent.py"
from managed_deepagents import ManagedServerRuntime, define_browser, define_deep_agent

def agent(runtime: ManagedServerRuntime):
    return define_deep_agent(
        name="browsing",
        browser=define_browser(scope="user", idle_ttl_seconds=900),
    )
```

팩토리가 다른 구성을 선택하더라도 루트 브라우저 선언은 유지하세요. 이 선언이 브라우저 지원을 활성화하고 배포의 브라우저 의존성을 설치합니다. 이 파일이 없으면 팩토리가 브라우저를 추가할 수 없습니다.

어떤 실행에서 브라우저 도구를 비활성화하려면 Python에서는 `browser=None`, TypeScript에서는 `browser: null`을 전달합니다. 미들웨어 인스턴스가 아니라 브라우저 정의를 전달하세요. 정적 에이전트 정의는 대신 선언 파일에서 브라우저 지원을 구성합니다.

## 함께 보기

- [브라우저 사용](https://docs.langchain.com/oss/python/deepagents/browser-use)
- [프로젝트 구조](managed-agents-project-structure.md)
- [샌드박스](managed-agents-sandboxes.md)
- [신원](managed-agents-identity.md)
