<!-- 원문: https://github.com/anthropics/anthropic-sdk-python/blob/v2.25.0/browser-toolset.md | Anthropic SDK 2.25.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 브라우저 도구 모음

`browser_toolset_20260801`은 *도구 모음*(toolset)입니다. `tools[]` 항목 하나로 멤버 도구 모음(`navigate`, `screenshot`, `left_click`, …)을 선언합니다. 각 호출은 `name`이 멤버이고 `toolset_name`이 `"browser"`인 `tool_use` 블록으로 도착합니다.

SDK는 브라우저 드라이버와 URL 정책을 제공하지 않습니다. 드라이버가 서브클래싱할 추상 클래스를 제공합니다. 호출이 드라이버에 도달하기 전에 SDK는 `url_policy`(`navigate`일 때), `file_policy`(`file_upload`일 때), 그리고 `confirm`(모든 호출)을 차례로 실행합니다. Chrome DevTools Protocol용 예제 드라이버는 [claude-quickstarts](https://github.com/anthropics/claude-quickstarts)에 있습니다.

## 빠른 시작

```py
from anthropic import Anthropic
from my_browser import MyBrowser, example_policy  # your driver and your URL policy, both shown below

with MyBrowser(backend, url_policy=example_policy(["example.com", "iana.org"])) as browser:
    runner = Anthropic().beta.messages.tool_runner(
        model="claude-sonnet-5-6",
        max_tokens=1024,
        tools=[browser],
        messages=[{"role": "user", "content": "Open example.com and tell me the page heading."}],
    )
    for message in runner:
        print(message)
```

- 브라우저는 직접 닫아야 합니다. 러너([tools.md](tools.md#tool-runner))는 브라우저를 닫지 않으므로 인스턴스 하나로 여러 번 실행할 수 있습니다.
- 러너는 턴의 브라우저 동작을 순서대로 실행하고, 실패하거나 거부된 첫 번째 동작에서 멈춥니다. 턴의 다른 도구는 계속 실행됩니다.
- 드라이버를 배포하기 전에 [브라우저 도구 모음을 안전하게 실행하기](#running-a-browser-toolset-safely)를 읽으세요.

러너 없이 사용하려면 `client.beta.messages.create()`의 `tools`에 `browser`를 전달하고, 답변(아래의 `message`)에 있는 각 브라우저 `tool_use`에 `browser.tool_result(tool_use)`로 응답하세요. 거부나 실패는 `is_error` 결과로 돌아오며, 그러면 루프는 그 턴의 이후 브라우저 동작을 실행하면 안 됩니다.

```py
from anthropic.types.beta import BetaToolResultBlockParam

uses = [b for b in message.content if b.type == "tool_use" and b.toolset_name == browser.toolset_name]
results: list[BetaToolResultBlockParam] = []
for use in uses:
    if results and results[-1].get("is_error"):  # a skipped tool_use still needs a result
        results.append({
            "type": "tool_result", "tool_use_id": use.id, "toolset_name": use.toolset_name, "is_error": True,
            "content": "Not executed: an earlier action in this turn failed.",
        })
    else:
        results.append(browser.tool_result(use))
```

## 드라이버 구현하기

```py
from anthropic.tools.browser import (
    BetaAbstractBrowserToolset20260801, BetaBrowserNavigateResult, BetaBrowserState,
    BetaScreenshotResult, BetaToolsetCallContext,
)
from anthropic.types.beta import BetaBrowserLeftClickInput, BetaBrowserNavigateInput, BetaBrowserScreenshotInput

class MyBrowser(BetaAbstractBrowserToolset20260801):
    def __init__(self, backend, **options):
        super().__init__(**options)
        self.backend = backend  # whatever reaches your browser: a DevTools client, a hosted browser's API

    def _browser_state(self, context: BetaToolsetCallContext) -> BetaBrowserState:
        return BetaBrowserState(
            tabs=[{"tab_id": t.id, "title": t.title, "url": t.url, "active": t.active} for t in self.backend.tabs()],
            state_changes=self.backend.drain_changes(),
        )

    def navigate(self, context: BetaToolsetCallContext, input: BetaBrowserNavigateInput) -> BetaBrowserNavigateResult:
        page = self.backend.goto(input.url, input.tab_id)  # as the model wrote it: see Addresses
        return BetaBrowserNavigateResult(url=page.url, status=page.status, title=page.title)

    def screenshot(self, context: BetaToolsetCallContext, input: BetaBrowserScreenshotInput) -> BetaScreenshotResult:
        return BetaScreenshotResult(data=self.backend.png_base64(input.tab_id))

    def left_click(self, context: BetaToolsetCallContext, input: BetaBrowserLeftClickInput) -> None:
        self.backend.click(input.target, input.tab_id)

    def close(self) -> None:
        super().close()  # first: it waits for calls in flight
        self.backend.close()
```

백엔드가 지원하는 멤버를 재정의하세요. 재정의하지 않은 멤버는 API에 `enabled: false`로 전송됩니다. `input`은 파싱된 `BetaBrowser<Member>Input`이며, 그 독스트링이 멤버의 계약입니다. `AsyncAnthropic`에는 `BetaAsyncAbstractBrowserToolset20260801`을 서브클래싱하세요. 이 클래스의 멤버, `_browser_state`, `close`는 `async def`입니다. 이 안내서에 나오는 이름은 `anthropic.tools.browser`에서, 오류는 `anthropic.tools`에서, 생성된 입력, 블록, `*Param` 타입은 `anthropic.types.beta`에서 임포트하세요.

멤버: `navigate`, `list_tabs`, `new_tab`, `switch_tab`, `close_tab`, `read_page`, `get_page_text`, `read_console`, `read_network`, `find`, `form_input`, `file_upload`, `scroll_to`, `screenshot`, `zoom`, `left_click`, `right_click`, `middle_click`, `double_click`, `triple_click`, `hover`, `left_click_drag`, `left_mouse_down`, `left_mouse_up`, `mouse_move`, `scroll`, `type`, `key`, `hold_key`, `wait`, `javascript_exec`.

- **상태.** 모든 드라이버는 브라우저를 보고하는 `_browser_state(context)`를 구현합니다. SDK는 실패하거나 거부된 호출을 포함해 모든 호출 뒤에 이를 호출합니다. 열린 탭을 모두 반환하고 쌓인 상태 변경을 비우세요. 상태 변경은 열린 탭과 다운로드(생성된 `BetaBrowserStateChange*Param` 타입), 그리고 닫은 네이티브 대화 상자마다 하나씩의 `BetaDialogDismissed(kind=..., message=...)`입니다. 대화 상자에 응답하는 멤버는 없기 때문입니다. 실패는 이 메서드 안에서 처리하세요. 여기서 발생한 예외는 실행을 중단합니다.
- **탭.** 정확히 하나의 탭을 사실대로 `active`로 표시하고, `tab_id`를 받는 모든 멤버에서 이를 따르세요. `confirm`에는 브라우저가 아니라 마지막 보고의 탭 URL이 표시됩니다. `new_tab` 이후에는 새 탭이 유일한 활성 탭이어야 하며, 그렇지 않으면 호출이 실패합니다.
- **결과.** 기본 클래스에 있는 각 멤버의 시그니처가 반환 타입을 알려 줍니다. 문자열은 모델을 위한 텍스트이며, 클릭 같은 동작에서는 최대 한 줄입니다. SDK는 `get_page_text` 같은 읽기 멤버의 텍스트를 자르지 않고 보내므로 길이를 제한하세요. 모델은 `new_tab`, `switch_tab`, `list_tabs`가 반환하는 것을 보지 않고 `browser_state` 블록을 읽습니다.
- **주소.** `navigate`는 모델이 쓴 그대로의 `input.url`이나 `back`, `forward`, `reload`라는 단어를 받습니다. 주소를 `url_policy`와 같은 방식으로 읽으세요. 스킴이 없으면 `https://`를 추가하고, `javascript:`, `view-source:`, `data:`, `file:`처럼 열 의도가 없는 다른 스킴은 모두 거부하세요.
- **좌표.** 좌표는 전체 뷰포트 스크린샷을 기준으로 한 뷰포트 픽셀입니다. 전체 페이지가 아니라 뷰포트를 장치 배율 1로 캡처하거나, 좌표를 직접 변환하세요. SDK는 이미지 크기를 조정하지 않으며, API는 [모델의 이미지 한도](https://platform.claude.com/docs/en/agents-and-tools/tool-use/computer-use-tool#handle-coordinate-scaling-for-higher-resolutions)를 넘는 이미지를 거부합니다.
- **입력값.** SDK는 `input`의 타입만 확인하고 값은 확인하지 않습니다. `wait`나 `hold_key`의 `duration`이 지원하는 것보다 길면 `ToolError`를 발생시키세요.
- **오류.** 멤버가 `ToolError`나 다른 예외를 발생시키면 모델은 그 텍스트를 가려지지 않은 상태로 읽고 실행은 계속됩니다. 경로와 URL을 넣지 말고, `download_failed.error`에서도 고정된 문구를 사용하세요. `str(exc)`는 절대 사용하지 마세요. 코드나 옵션의 실수를 나타내는 `ToolsetUsageError`는 전파되어 실행을 중단합니다.
- **API 없이 시험하기.** 직접 만든 `BetaToolUseBlock`을 `tool_result()`에 전달하세요. 정책과 `confirm`도 함께 실행됩니다: `browser.tool_result(BetaToolUseBlock(type="tool_use", id="toolu_1", toolset_name="browser", name="navigate", input={"url": "example.com"}))`.

## 옵션

옵션을 변경하려면 새 도구 모음과 새 러너를 만드세요. `url_policy`, `file_policy`, `confirm`에서 예외가 발생하면 호출이 거부됩니다.

| 옵션 | 설명 | 설정하지 않은 경우 |
|---|---|---|
| `configs` | 멤버를 켜거나 끄는 `{"<member>": {"enabled": bool}}` | `file_upload`, `read_console`, `read_network`, `javascript_exec`가 꺼진 상태로 유지됨 |
| `url_policy` | 각 `navigate`의 주소를 검사하는 `(context, url) -> None` | `navigate`를 검사하지 않음 |
| `file_policy` | `BetaLocalFilePolicy` 같은 `BetaFilePolicy` | 업로드가 거부되고 다운로드 경로는 숨겨진 상태로 유지됨 |
| `confirm` | 모든 호출 전에 묻는 `(context) -> bool` | 아무것도 묻지 않음 |
| `tool_configs` | `{"cache_control": {"type": "ephemeral"}}` 같은 `tools[]` 항목의 다른 필드 | 아무것도 보내지 않음 |

**승인.** `confirm(context)`가 `True`를 반환할 때만 승인됩니다. 다른 응답은 모두 호출을 거부합니다(거부 문구를 정하려면 `ToolError`를 발생시키세요). 확인 대상으로 삼지 않는 멤버에는 `True`를 반환하세요. `javascript_exec`와 `file_upload`는 `confirm` 없이 활성화할 수 없습니다.

`context.tab_url`은 드라이버의 마지막 보고에 있는 대상 탭의 URL입니다. 그 뒤로 페이지가 이동했을 수 있으며, 승인된 호출은 그 시점에 탭이 있는 곳에서 실행됩니다. `None`(첫 번째 호출, 보고에 없는 탭)은 탭이 비어 있다는 뜻이 아니라 페이지를 알 수 없다는 뜻입니다. 사이트별로 승인을 기억한다면, URL이 없거나 호스트가 없을 때(`about:blank`, 브라우저 오류 페이지)마다 다시 물으세요.

승인자에게 멤버, 페이지, 입력을 보여 주고, 보이지 않는 문자는 모두 이스케이프하세요(`tab_url`도 포함). 모델이 페이지 내용을 그대로 전달하고 있을 수 있으며, 승인자가 읽는 것이 실제로 실행되는 것이어야 합니다.

```py
import json
from anthropic.tools.browser import BetaConfirmContext

def confirm(context: BetaConfirmContext) -> bool:
    if context.member not in {"javascript_exec", "file_upload"}:
        return True
    # json.dumps escapes every non-ASCII and control character; ask_user is how you ask a person
    page = json.dumps(context.tab_url) if context.tab_url else "an unknown page"
    return ask_user(f"Allow {context.member} on {page}?\n{json.dumps(context.input.to_dict(), indent=2)}")
```

**훅.** 모든 호출의 앞뒤에서 코드를 실행하려면 `execute(context, name, input)`을 재정의하고 `super().execute(...)`를 호출하세요. 모든 호출을 원격 브라우저로 전달하려면 `super()`를 건너뛰세요. 이 훅은 정책과 `confirm` 뒤에 실행되므로, 여기서 변경한 입력은 아무것도 검사하지 않습니다. `execute`를 재정의하면 모든 멤버가 제공되는 것으로 표시되어, 기본적으로 켜져 있는 모든 멤버가 모델에 제공됩니다. 제공하지 않는 멤버는 `configs`에서 끄세요.

## 브라우저 도구 모음을 안전하게 실행하기

모델이 방문하는 페이지는 모델의 동작을 유도합니다. 페이지는 브라우저를 내부 서비스로 향하게 하거나, 호스트에서 파일을 빼내거나, 중대한 결과를 낳는 동작을 일으키려 할 수 있습니다. 일회용 프로필이 아닌 환경에서 드라이버를 실행하기 전에 다음을 모두 수행하세요.

1. **`url_policy`를 전달하세요.** 설정하지 않으면 `navigate`를 검사하지 않습니다. [URL 정책](#url-policy)을 참고하세요.
2. **드라이버에서 요청을 가로채세요.** 정책은 모델이 요청하는 주소만 봅니다. 리디렉션, 하위 리소스, 페이지가 시작한 탐색은 보지 못합니다. 도구 모음은 정책을 노출하지 않으므로 따로 보관하고(`self._policy = options.get("url_policy")`), 요청 핸들러에서 `self._policy(BetaURLContext(), url)`로 호출하세요. 비동기 정책은 await하지 않으면 아무것도 거부하지 않습니다. 예외가 발생하면 요청을 중단하고, 거부한 페이지 시작 탐색은 `BetaNavigationRefused()` 상태 변경으로 보고하세요.
3. **브라우저 컨테이너에 송신 규칙을 두세요.** 작업에 필요한 호스트만 허용하세요. 이것이 최후의 방어선입니다. 가로채기는 모든 요청을 보지 못합니다. 열린 DevTools 포트는 인증 없이 브라우저를 완전히 제어할 수 있게 하고 정책과 `confirm`을 우회하므로, 모델 루프의 호스트만 접근할 수 있게 하세요.
4. **`file_policy`를 전달하거나 `file_upload`를 꺼 두세요.** `file_upload`는 모델이 탐색 중인 페이지가 브라우저 호스트의 파일을 읽을 수 있게 합니다. [파일 정책](#file-policy)을 참고하세요.
5. **중대한 멤버는 `confirm`으로 통제하세요.** `confirm`은 멤버, 입력, 탭의 URL을 보지만 클릭이 무엇을 하는지는 보지 못합니다. `javascript_exec`와 `file_upload`는 어디서나 사람에게 묻고, 구매, 메시지 전송, 약관 동의가 일어날 수 있는 사이트에서는 클릭, `type`, `key`, `form_input`도 사람에게 물으세요.
6. **브라우저를 격리하세요.** 세션마다 하나의 컨테이너나 VM에서 실행하세요. 새 프로필을 사용하고, 자격 증명을 두지 않고, 업로드 루트와 다운로드 디렉터리 외에는 마운트하지 않고, 모델이 호출할 수 있는 다른 도구와 파일 시스템을 공유하지 마세요. 모델 루프, 도구 모음, API 키는 그 밖에 두세요.
7. **페이지가 반환하는 모든 것을 신뢰할 수 없는 것으로 다루세요.** 제목, URL, 파일 이름, 다운로드한 파일이 모두 포함됩니다. 검사 없이 실행하거나, 신뢰하는 것으로 저장하거나, 전달하지 마세요. URL은 자격 증명과 `data:` 본문이 있더라도 가려지지 않은 채 모델과 `confirm`에 도달합니다.

**호스팅 브라우저.** 송신 규칙과 격리(3, 6)는 공급자의 몫이므로, 가로채기가 놓친 요청은 공급자의 네트워크가 닿을 수 있는 곳이면 어디든 닿을 수 있습니다. 호스팅 브라우저는 업로드 루트를 마운트할 수 없습니다. 경로 업로드를 거부하고 `document_ids`를 사용하거나, 브라우저가 실행되는 곳에서 경로를 검사하세요.

### URL 정책

`url_policy(context, url)`은 허용하려면 `None`을 반환하고, 거부하려면 `ToolError`를 발생시킵니다. `url`은 모델이 쓴 그대로의 문자열입니다. 앞뒤 공백을 자르지 않고, 정규화하지 않고, 스킴을 추가하지 않습니다. `back`, `forward`, `reload`는 정책에 전달되지 않습니다.

```py
import re
from urllib.parse import urlsplit
from anthropic.tools import ToolError
from anthropic.tools.browser import BetaURLContext, BetaURLPolicy

def example_policy(allowed_hosts: list[str]) -> BetaURLPolicy:
    """An example, not a production policy: http(s) pages on the allowed hosts or their subdomains."""
    hosts = [host for host in (entry.strip().lower().rstrip(".") for entry in allowed_hosts) if host]

    def policy(_context: BetaURLContext, url: str) -> None:
        # A browser, or a strip() in your driver, drops these before the scheme is read: " file:" would pass below.
        if re.search(r"[\s\x00-\x1f\x7f]", url):
            raise ToolError("blocked: the address contains whitespace or a control character")
        # Judge what the browser will open: no scheme means https://, and a backslash reads as a slash.
        with_scheme = url if re.match(r"[a-z][a-z0-9+.-]*:", url, re.I) else f"https://{url}"
        parts = urlsplit(with_scheme.replace("\\", "/"))  # a parse error raises, which also refuses
        host = (parts.hostname or "").lower()
        if parts.scheme not in ("http", "https") or not any(host == h or host.endswith("." + h) for h in hosts):
            raise ToolError(f"blocked: {url} is not on an allowed host")

    return policy
```

운영용 정책에는 더 많은 것이 필요합니다. 브라우저가 읽는 방식으로 주소를 파싱하고, 하나의 호스트나 IP 주소가 가질 수 있는 여러 표기를 고려하세요. 이 정책은 `localhost:3000`만 있으면 스킴으로 읽어 거부합니다.

### 파일 정책

`BetaLocalFilePolicy`는 SDK가 제공하는 `file_policy`입니다. SDK를 실행하는 머신에서 경로를 판단하므로, 업로드 루트를 브라우저 컨테이너의 같은 경로에 마운트하세요. 직접 작성하려면 `BetaFilePolicy`를 구현하고 `beta_check_upload_path(path, roots)`를 기반으로 만드세요.

```py
from anthropic.tools.browser import BetaLocalFilePolicy

browser = MyBrowser(
    backend,
    configs={"file_upload": {"enabled": True}},  # MyBrowser must also implement file_upload
    confirm=confirm,
    file_policy=BetaLocalFilePolicy(
        upload_roots=["/task/uploads"],
        upload_document_ids=["file_011CNha8iCJcU1wXNR6q4V8w"],  # Files API documents the model may attach
        download_dir="/task/downloads",
    ),
)
```

- 먼저 업로드 루트를 만드세요. 존재하지 않는 루트는 아무것도 허용하지 않습니다. 업로드하려면 파일이 존재해야 하며, 루트 아래의 심볼릭 링크는 상대 경로여야 하고 그 루트 안에 머물러야 합니다. 검사는 드라이버가 파일을 열기 전에 한 번만 실행되므로, 모델이 닿을 수 있는 어떤 것도 루트에 쓰지 못하게 하세요.
- 드라이버가 모든 업로드 루트 밖에 있고 모델의 다른 도구가 닿을 수 없는 전용 다운로드 디렉터리 하나를 사용하도록 하세요. `download_dir`은 다운로드를 옮기지 않습니다. 모델이 볼 수 있는 경로를 제한할 뿐이며, 이것도 `expose_download_paths=True`일 때만 적용됩니다.
