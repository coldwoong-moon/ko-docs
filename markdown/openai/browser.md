<!-- 원문: https://github.com/openai/openai-python/blob/v3.76.1/docs/browser.md | OpenAI SDK 3.76.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 브라우저 도구와 혼합 Responses 도구

`BrowserToolset`은 제공된 드라이버의 메서드를 Responses 함수 도구로 바꿉니다. Responses API에 네이티브 브라우저 도구 타입을 추가하는 것은 아닙니다. 모델은 함수 도구를 지원해야 합니다. 스크린샷은 `function_call_output` 안에서 네이티브 `input_image` 파트로, `input_text` 상태 보고와 함께 전송됩니다. SDK는 브라우저를 설치하거나, 브라우저 프로필에 접근하거나, 드라이버의 세션을 관리하지 않습니다. 로컬 Playwright 리더는 [읽기 전용 빠른 시작](https://github.com/openai/openai-python/blob/v3.76.1/examples/browser/README_read_only.md)을, 자체 소유한 예약 양식은 [Fieldwork](https://github.com/openai/openai-python/blob/v3.76.1/examples/browser-use-demo/README.md)를 참고하세요.

## 비동기 드라이버로 시작하기

Python 3.10 이상을 사용하세요. 환경을 만들고 SDK와 Playwright를 설치합니다.

```sh
python3 -m venv .venv
.venv/bin/python -m pip install openai playwright==1.64.1
.venv/bin/python -m playwright install chromium
```

Linux에서 번들로 제공되는 Chromium이 샌드박스를 활성화한 상태로 시작되지 않는다면, 빠른 시작을 실행하기 전에 로컬에 설치된 Chrome을 선택하세요.

```sh
export OPENAI_EXAMPLE_BROWSER_CHANNEL=chrome
```

Playwright에 번들로 포함된 Chromium을 사용하려면 이 변수를 설정하지 마세요. 어느 쪽을 선택해도 브라우저 샌드박스는 활성화된 상태로 유지됩니다.

Windows에서는 `.venv/bin/python` 대신 `.venv\Scripts\python.exe`를 사용하세요. 셸에서 `OPENAI_API_KEY`와 `OPENAI_MODEL`을 설정하세요. 프로젝트에서 사용할 수 있고 Responses 함수 도구를 지원하는 모델을 사용하세요. 다음 코드를 `reader.py`로 저장한 뒤 `.venv/bin/python reader.py`를 실행하세요.

```python
import asyncio
import os

from openai import AsyncOpenAI
from openai.lib.browser import (
    AsyncBrowserToolset,
    BrowserError,
    BrowserState,
    TabInput,
)
from openai.lib.responses_tool_runner import AsyncResponsesToolRunner
from playwright.async_api import Page, async_playwright


class Reader:
    def __init__(self, page: Page) -> None:
        self.page = page

    async def state(self) -> BrowserState:
        return {"tabs": [{"id": "one", "url": self.page.url, "title": await self.page.title(), "active": True}]}

    async def get_page_text(self, args: TabInput) -> str:
        if args["tab_id"] not in (None, "one"):
            raise BrowserError("Unknown tab.")
        return await self.page.locator("body").inner_text()


async def main() -> None:
    channel = os.environ.get("OPENAI_EXAMPLE_BROWSER_CHANNEL")
    if channel not in (None, "chrome"):
        raise ValueError("OPENAI_EXAMPLE_BROWSER_CHANNEL must be unset or chrome.")
    async with async_playwright() as playwright, AsyncOpenAI() as client:
        session = await playwright.chromium.launch(
            channel=channel, chromium_sandbox=True, env={"PATH": os.environ["PATH"]}
        )
        try:
            page = await session.new_page()
            await page.set_content("<title>Cafe</title><p>Cafe hours: 08:00-16:00.</p>")
            browser = AsyncBrowserToolset(Reader(page), members=["get_page_text"])
            response = await AsyncResponsesToolRunner(browser=browser).run(
                client,
                {
                    "model": os.environ["OPENAI_MODEL"],
                    "input": "Read the page and tell me when the cafe closes.",
                    "store": False,
                },
                max_steps=3,
            )
            print(response.output_text)
        finally:
            await session.close()


asyncio.run(main())
```

답변에는 카페가 16:00에 문을 닫는다고 나와야 합니다. 이 예제는 실제로 격리된 브라우저 페이지의 현재 텍스트를 보냅니다. 드라이버는 알 수 없는 탭을 거부하며, 쓰기를 노출하지 않으므로 승인 콜백이 필요하지 않습니다. 샘플 페이지를 애플리케이션이 제어하는 페이지로 바꾸고, 작업에 필요한 읽기만 허용하세요. 격리된 세션과 그 정리는 애플리케이션에서 맡으세요.

동기 버전은 `BrowserToolset`과 `ResponsesToolRunner`입니다. 이들에는 동기 드라이버 메서드와 콜백을 사용하세요. 직접 만든 루프에서는 Responses 요청에 `browser.tools`를 보내세요. 반환된 각 브라우저 함수 호출을 `browser.execute(call)`에 전달하세요. 비동기 호출자는 `execute`를 await합니다.

## 드라이버 계약

드라이버와 승인 콜백은 신뢰할 수 있는 애플리케이션 코드에서 만드세요. 실행 가능한 구성을 신뢰할 수 없는 페이지 데이터와 분리하고, 페이지 데이터는 선언된 드라이버 보고 필드를 통해 반환하세요.

탭 상태는 `https://example.com:8443` 같은 HTTP 및 HTTPS 오리진을 자격 증명, 경로, 쿼리, 프래그먼트 없이 보고합니다. 레거시 상태(관찰 메타데이터가 없는 상태)는 `about:blank`를 유지하고, 다른 URL은 `data:`나 `file:`처럼 스킴만 보고합니다. UTF-8 2048바이트 한도는 보고되는 값에 적용되므로, 페이지 경로가 길어도 상태 읽기를 막지 않습니다. 관찰 메타데이터가 있는 상태는 HTTP(S) URL 또는 `about:blank`만 받으며 HTTP(S) 오리진을 표시합니다. 제목은 문자 경계에서 UTF-8 1,024바이트로 자르고, 필요하면 `title_truncated`를 설정합니다. SDK는 관찰 메타데이터의 유무와 관계없이 탭 개수에 한도를 두지 않습니다. 개별 드라이버는 자체 한도를 설정할 수 있습니다. 제목과 페이지 내용에는 여전히 애플리케이션의 개인 정보 보호 정책이 필요합니다.

드라이버는 `state() -> BrowserState`를 구현해야 합니다. 상태에는 문자열 `id`, `title`, `url`과 불리언 `active`가 있는 `tabs`가 들어 있습니다. ID는 고유해야 합니다. 탭이 있으면 정확히 하나가 활성 상태여야 합니다. 기본적으로 SDK는 상태로부터 `browser_list_tabs`를 제공합니다. 또한 드라이버가 구현한 다음의 이름 지정 메서드만 등록합니다.

| 드라이버 메서드 | 타입 지정 인수 | 결과 |
| --- | --- | --- |
| `navigate` | `NavigateInput`: url, tab_id | 문자열 또는 None |
| `read_page` | `ReadPageInput`: filter("all" 또는 "interactive"), tab_id | 문자열, BrowserReadV1 또는 None |
| `get_page_text` | `TabInput`: tab_id | 문자열, BrowserReadV1 또는 None |
| `find` | `FindInput`: query, tab_id | 문자열, BrowserReadV1 또는 None |
| `click`, `hover`, `scroll_to` | `ClickInput`: target, tab_id | 문자열 또는 None |
| `type` | `TypeInput`: target, text, tab_id | 문자열 또는 None |
| `key` | `KeyInput`: keys(문자열 리스트), tab_id | 문자열 또는 None |
| `scroll` | `ScrollInput`: direction, amount, tab_id | 문자열 또는 None |
| `wait_for` | `WaitForInput`: text, timeout_ms, tab_id | 문자열 또는 None |
| `select_option` | `SelectOptionInput`: target, values(문자열 리스트), tab_id | 문자열 또는 None |
| `screenshot` | `TabInput`: tab_id | Responses `input_image` 딕셔너리 |
| `zoom` | `ZoomInput`: tab_id, region | Responses `input_image` 딕셔너리 |
| `new_tab` | `NewTabInput`: url | 문자열 또는 None |
| `switch_tab`, `close_tab` | `TabInput`: tab_id | 문자열 또는 None |

도구 호출에는 모든 필드가 필요합니다. 대부분의 `tab_id` 필드는 활성 탭을 뜻하는 null을 받지만, `switch_tab`과 `close_tab`에는 문자열이 필요합니다. 새 탭 URL이 null이면 빈 페이지를 뜻합니다. 스크린샷에는 비어 있지 않은 `image_url`이나 `file_id`가 적어도 하나 있어야 하며 `detail`을 지정할 수 있습니다. 두 소스가 모두 있을 수도 있으며, 제공된 소스는 모두 유효해야 합니다. 스크린샷과 확대 이미지는 `type`, `image_url`, `file_id`, `detail`, 그리고 네이티브 선택 항목인 `prompt_cache_breakpoint={"mode": "explicit"}`만 허용합니다. 도우미는 최종 상태를 읽기 전에 이 중단점을 검증하고 복사합니다. `detail`은 생략하거나 None으로 두거나 `auto`, `low`, `high`, `original`로 설정할 수 있습니다. 선택적 `zoom` 메서드는 너비와 높이가 양수인 네 개의 음이 아닌 안전한 정수로 `[left, top, right, bottom]`을 받습니다. 드라이버가 뷰포트 경계를 확인하고 자르기를 담당합니다. 잘라 낸 뒤의 좌표는 여전히 원래의 전체 스크린샷을 기준으로 합니다. 확대는 읽기이며 포인터 권한을 부여하지 않습니다. SDK는 최종 상태 콜백을 호출하기 전에 이미지를 검증하고 복사합니다. 페이지 읽기에 나오는 대상 ID의 의미와 수명은 드라이버가 정의합니다. ID를 현재 페이지에서 안정적으로 유지하고, 오래된 ID는 명시적으로 거부하세요.

`scroll_to`에는 확인이 필요합니다. `wait_for`는 읽기이며, 그 텍스트는 공백을 정규화한 뒤 비어 있지 않고 UTF-8로 최대 256바이트여야 합니다. 타임아웃은 1에서 30000밀리초 사이의 정수입니다. `state`, 탐색, 읽기, 입력, 선택적 메서드를 포함한 모든 브라우저 드라이버 메서드는 선택적 키워드 전용 매개변수 `cancelled`를 선언할 수 있습니다. 일반 함수 실행기도 마찬가지입니다. SDK는 메서드가 선언한 경우에만 호출자의 판별 함수를 전달하므로, 이 매개변수가 없는 기존 메서드도 계속 동작합니다. 효과를 일으키기 전에 이를 확인하고, 중지 요청 후에는 계속 참으로 유지하세요. 하부 라이브러리가 허용하는 경우 I/O를 신속하게 중단하는 데 사용하세요. 취소 계약과 자체 예제는 [탐색과 대기](browser-navigation.md)를 참고하세요.

전체 드라이버에서 선택한 메서드만 노출하려면 `members=["read_page", "get_page_text", "screenshot"]`을 전달하세요. 이름은 해당 드라이버가 구현한 고유한 고정 멤버여야 하며, `list_tabs`에는 `state()`만 있으면 됩니다. 빈 리스트는 어떤 메서드도 노출하지 않습니다. SDK는 생성 시 선택 항목을 복사하고 고정된 도구 순서를 유지합니다. 확인과 URL 정책은 선택한 메서드에만 필요합니다. 명시적으로 비활성화된 호출은 상태를 읽거나 동의를 구하기 전에 `BrowserError`를 발생시킵니다. `members`를 생략하면 `list_tabs`를 포함한 기본 동작이 유지됩니다. `list_tabs`를 비활성화해도 다른 성공한 작업이 반환하는 상태는 숨겨지지 않습니다.

이 드라이버가 실제로 구현한 기본값에 이름이 지정된 선택적 메서드를 추가하려면 `additional_members=["read_page_scoped", "hover_at"]`을 사용하세요. 추가하는 메서드는 존재해야 합니다. `members`와 `additional_members`를 함께 전달하지 마세요. 두 선택 모두 고정된 SDK 순서를 유지합니다. `DEFAULT_BROWSER_MEMBERS`와 `BROWSER_MEMBERS`는 각각 기본 이름과 모든 고정 이름을 담은 불변 튜플로 내보내집니다. 이들은 특정 드라이버의 기능이 아니라 SDK의 어휘를 나타냅니다.

타입 검사에서 상태만 있는 최소 드라이버에는 `BrowserDriver`를 사용하세요. `BrowserReadDriver`, `BrowserNavigationDriver`, `BrowserClickDriver`, `BrowserScreenshotDriver`는 이름에 해당하는 기능을 추가합니다. 비동기 변형에는 `Async` 접두사가 붙습니다. 드라이버가 이들을 상속할 필요는 없으며 구조적 구현으로도 동작합니다. 비동기 드라이버 메서드에는 비동기 도구 모음을, 동기에는 동기를 사용하세요. 생성자는 선택된 메서드에서 알려진 불일치를 거부합니다. 어노테이션이 없는 래퍼는 모호할 수 있으며, SDK는 메서드를 실행할 때 그 결과를 확인합니다.

## 범위 지정 읽기와 포인터 입력 선택적으로 사용하기

이 고정 멤버들은 드라이버가 구현하더라도 기본적으로 꺼져 있습니다. 사용 가능한 기본값을 유지하려면 `additional_members`를, 전체 집합을 직접 고르려면 `members`를 사용하세요. 범위 지정 리더는 `additional_members=["read_page_scoped"]`를 사용할 수 있습니다. 포인터 드라이버는 `members=["screenshot", "click_at", "drag_path", "hold_keys"]`를 사용할 수 있으며 `confirm`을 전달해야 합니다.

| 메서드 | 타입 지정 인수 필드 | 결과 |
| --- | --- | --- |
| `click_at` | `ClickAtInput`: tab_id, x, y, button, click_count, keys | 문자열 또는 None |
| `hover_at` | `HoverAtInput`: tab_id, x, y | 문자열 또는 None |
| `set_checked` | `SetCheckedInput`: tab_id, target, checked(불리언) | 문자열 또는 None |
| `drag_path` | `DragPathInput`: tab_id, path, keys | 문자열 또는 None |
| `hold_keys` | `HoldKeysInput`: tab_id, keys, duration_ms | 문자열 또는 None |
| `read_page_scoped` | `ReadPageScopedInput`: tab_id, root, depth, filter | `BrowserScopedReadV1` |

모든 필드가 필요하며, `tab_id=None`은 활성 탭을 뜻합니다. 경로 점의 추가 필드를 포함해 추가 프로퍼티는 거부됩니다. 좌표는 전체 CSS 뷰포트 안의 음이 아닌 안전한 정수입니다. 확대한 뒤에도 전체 뷰포트를 기준으로 하며, 드라이버가 현재 경계를 확인합니다. `click_at`은 `button`으로 `left`, `right`, `middle`을, `click_count`로 1, 2, 3을 받습니다. `drag_path`에는 정확히 `{"x": x, "y": y}` 형태의 점이 2개에서 100개까지 있습니다. 이 메서드들에서 `keys`는 `Control`, `Alt`, `Meta`, `Shift` 수정자의 중복 없는 리스트입니다. 빈 리스트도 유효합니다.

`hold_keys`는 각각 UTF-8로 최대 64바이트인 비어 있지 않은 고유한 키 이름 1개에서 8개와, 1에서 3000 사이의 `duration_ms`를 받습니다. 키 이름은 유효한 유니코드 스칼라 값을 담아야 합니다. 모든 숫자는 유한한 안전 정수여야 하며 불리언은 거부됩니다. 상태를 변경하는 세 메서드는 실행 전에 정확히 `True`를 반환하는 `confirm`이 필요합니다. 또한 호출별 `cancelled` 판별 함수를 키워드 인수로 받습니다. 기존 메서드의 시그니처는 바뀌지 않습니다. `BrowserToolset`에는 동기 메서드와 콜백을, `AsyncBrowserToolset`에는 비동기 메서드와 콜백을 사용하세요.

`read_page_scoped`는 읽기이며 확인이 필요하지 않습니다. root가 `None`이면 보이는 섹션을 찾아냅니다. 문자열 root는 드라이버가 발급한 범위 참조이며, 선택자가 아닙니다. 비어 있지 않은 유효한 유니코드여야 하고 UTF-8로 최대 256바이트여야 합니다. `depth`는 1에서 32까지이며, `filter`는 `all` 또는 `interactive`입니다. 선택한 root 안의 DOM 깊이에는 프레임 한도와 섀도 한도와는 별개의 자체 카운터가 있습니다.

`openai.lib.browser`에서 내보내는 `BrowserScopedReadV1` 딕셔너리를 반환하세요. 여기에는 기존의 `version`, `text`, `elements`, `omitted` 필드와 함께 `{"ref": ..., "label": ...}` 항목의 리스트인 `scopes`가 있습니다. SDK는 범위의 개수에 고정된 한도를 두지 않습니다. 각 ref와 label은 비어 있지 않은 유효한 유니코드여야 하며 UTF-8로 최대 256바이트여야 합니다. 범위 참조는 고유해야 하며 어떤 요소 참조와도 같을 수 없습니다. 범위를 포함한 투영된 보고 전체에는 SDK의 바이트 한도가 없습니다. 이 메서드는 문자열 결과와 `None` 결과를 거부합니다. SDK는 최종 상태 콜백 전에 알려진 필드를 복사합니다. 원래의 `BrowserReadV1` 보고와 그 일곱 가지 동작 역할은 바뀌지 않습니다.

범위 참조는 읽기 root를 선택할 수 있지만 요소의 변경을 승인할 수는 없습니다. 요소 참조와 같은 탭, 문서, 세대, 가시성 무효화 규칙을 적용하세요. 요소 동작은 범위 참조를 거부해야 합니다. 필드의 개인 정보 보호와 작업 한도는 드라이버에 두세요.

## 진단, 스크립트, 파일 전송 선택적으로 사용하기

다음 네 메서드도 기본적으로 꺼져 있습니다. 각각을 `members`에서 선택하고, 진단 읽기를 포함해 `confirm`을 제공하세요. 드라이버가 구현한 것만으로는 모델에 노출되지 않습니다.

| 메서드 | 필수 인수 | 결과 |
| --- | --- | --- |
| `read_diagnostics` | `tab_id`, `source`, `limit` | 요소가 없는 `BrowserReadV1` |
| `run_script` | `tab_id`, `source`, `timeout_ms` | 텍스트 |
| `upload_file` | `grant_id` | `BrowserFileOutcome` |
| `download_file` | `grant_id` | `BrowserFileOutcome` |

`read_diagnostics`에서는 소스로 `console` 또는 `network`를, 한도로 1에서 100 사이의 값을 선택하세요. 빈 `elements` 배열이 있는 구조화된 읽기를 반환하세요. 드라이버는 비공개 데이터를 걸러 내고 기록의 크기를 제한해야 합니다. 원시 헤더, 쿠키, 자격 증명, 걸러 내지 않은 콘솔 메시지를 반환하지 마세요.

`run_script`는 유효한 유니코드로 된 비어 있지 않은 소스와 1에서 30000밀리초 사이의 타임아웃을 받습니다. SDK는 소스 전체를 보존합니다. 유효한 유니코드로 된 텍스트를 반환하세요. 빈 문자열은 유효하지만 null 결과는 유효하지 않습니다. SDK는 큰 결과도 보존합니다. 스크립트는 페이지의 권한으로 실행됩니다. 자격 증명이 없는 새 세션을 사용하고, 네트워크 접근을 제한하고, 실행 상태가 불확실해지면 세션을 폐기하세요. 로컬 대기자를 중지했다고 해서 페이지 스크립트가 중지되었다는 증거는 아닙니다.

파일 메서드는 호출자가 발급한 `grant_id`만 받습니다. 이 값은 비어 있지 않은 유효한 유니코드여야 하며 UTF-8로 최대 256바이트여야 합니다. 이 허가는 승인되고 작업 범위로 한정된 파일 하나를 식별하며, 경로나 URL이 아닙니다. 파일 소유자는 별도의 파일 승인을 받아야 합니다. 만료와 소유권을 다시 확인하고, 크기 한도를 강제하고, 허가를 한 번만 사용하도록 해야 합니다. 브라우저 확인은 이 파일 승인을 대신하지 않습니다.

정확히 `version`, `status`, `effect`, `cleanup`을 반환하세요. `version`은 1로 설정합니다. `cleanup`은 `not_started`, `pending`, `completed` 중 하나입니다. 유효한 status/effect 쌍은 다음과 같습니다.

| `status` | `effect` |
| --- | --- |
| `completed` | `completed` |
| `refused` | `none` |
| `unknown` | `unknown` |
| `interrupted` | `none` 또는 `unknown` |

SDK는 최종 브라우저 상태를 요청하기 전에 이 결과를 복사하고 검증합니다. `completed`만이 도구 출력의 `ok`를 true로 설정합니다. 다른 결과는 `ok`가 false인 구조화된 결과를 유지하므로, 실행기는 해당 응답에서 이에 의존하는 브라우저 호출을 건너뜁니다. 결과를 알 수 없는 전송을 재시도하기 전에 실제 파일과 애플리케이션 상태를 확인하세요. 파일 결과는 이후의 양식 제출이나 업무 동작이 성공했다는 것을 증명하지 않습니다.

`run_script`, `upload_file`, `download_file`, 진단 읽기는 다른 브라우저 메서드와 같은 `cancelled` 키워드를 선언할 수 있습니다. Python은 `RunScriptInput`, `ReadDiagnosticsInput`, `BrowserFileInput`, `BrowserFileOutcome`을 내보냅니다.

## 구조화된 페이지 읽기 반환하기

세 가지 읽기 메서드는 `BrowserReadV1` 딕셔너리를 반환할 수 있습니다.

```python
from openai.lib.browser import BrowserReadV1

read: BrowserReadV1 = {
    "version": 1,
    "text": "Dispatch queue",
    "elements": [{"ref": "current-button", "role": "button", "label": "Dispatch BP-1207"}],
    "omitted": ["value"],
}
```

각 요소에는 고유한 `ref`, 비어 있지 않은 label, 그리고 `button`, `textbox`, `combobox`, `checkbox`, `radio`, `slider`, `listbox` 역할 중 하나가 있습니다. 선택적인 `value`와 `options: [{"label": ..., "value": ...}]`에는 드라이버가 모델에 보여 주도록 허용한 데이터만 담습니다. `get_page_text`는 빈 `elements` 리스트를 반환해야 합니다. SDK는 문자열을 구조화된 읽기로 파싱하지 않습니다. `None` 결과는 갱신된 브라우저 상태만 제공합니다. 텍스트 없이 읽기가 완료되면 빈 문자열을 반환하세요. 체크박스와 라디오 요소는 불리언 `checked`를, 리스트박스 옵션은 불리언 `selected`를 보고할 수 있습니다. SDK는 다른 역할에서는 이 필드들을 생략합니다. 드라이버의 필드 요구 사항은 [네이티브 브라우저 양식](browser-forms.md)을 참고하세요.

SDK는 최종 상태를 읽기 전에 알려진 필드를 복사합니다. 유효하지 않은 보고는 거부하고 실행을 중단합니다. 알 수 없는 필드는 읽지 않고 생략합니다. ref와 label에는 256바이트, value에는 512바이트의 한도가 있습니다. SDK는 요소나 옵션의 개수, 페이지 텍스트 크기, 보고 전체 크기를 제한하지 않습니다. 텍스트는 유효한 유니코드 스칼라 값을 담아야 합니다. 생략 코드는 `BrowserReadV1` 타입의 고유한 멤버여야 하며, 불완전한 범위를 보고하는 데 사용합니다.

가시성, 필드의 개인 정보 보호, ref의 유효성은 드라이버가 책임집니다. 크기 검사를 한다고 해서 임의의 페이지 데이터가 안전해지는 것은 아닙니다. 드라이버의 작업을 애플리케이션이 허용하는 문서와 필드로 제한하고, 불완전한 범위는 `omitted`로 보고하세요. Fieldwork는 자체의 고정된 예약 페이지만 구현하며, 일반적인 브라우징, 임의의 DOM 필터링, 프레임과 섀도 루트 지원을 내세우지 않습니다.

## 확인, 탐색, 복구

드라이버가 상태를 변경할 수 있는 메서드를 구현하면 생성할 때 `confirm(ctx)`가 필요합니다. 여기에는 클릭, 입력, 키보드 동작, 스크롤, 선택, 호버, 탭 변경, 탐색이 포함됩니다. 탐색이나 새 탭 메서드에는 `url_policy(ctx, url)`도 필요합니다. 계속 진행하려면 두 콜백 모두 정확히 `True`를 반환해야 합니다. 비동기 도구 모음에는 비동기 콜백이 필요합니다. `confirm_reads`에 대한 확인을 포함해 두 콜백은 선택적 `cancelled` 키워드 매개변수를 선언할 수 있습니다. 도우미는 콜백이 선언한 경우에만 현재의 취소 확인 함수를 전달하므로 기존 콜백 시그니처도 계속 동작합니다. 대화형 승인은 이 확인 함수를 검사해 신속하게 반환할 수 있습니다. 실행 중인 콜백이 반환하거나 예외를 발생시킬 때까지 도구 모음은 사용 중 상태로 유지됩니다. SDK는 상태를 변경하는 메서드 전에 확인을 요청합니다. 기본적으로 읽기 전용 메서드는 `confirm`을 호출하지 않습니다. 선택한 읽기를 보호하려면 `confirm_reads=["list_tabs", "get_page_text", "screenshot"]`도 전달하세요. 이 도구 모음에 등록된 읽기만 포함하세요.

`confirm_reads`를 사용하면 콜백이 `BrowserReadConfirmContext`를 받을 수 있습니다. 이 컨텍스트의 `phase`는 `"before_read"`이고 `state`는 None입니다. SDK가 아직 URL, 제목, 탭 목록, 페이지를 읽지 않았기 때문입니다. 원래의 `call_id`, `member`, 검증된 `arguments`도 들어 있습니다. 거부나 정책 실패는 고정된 텍스트를 반환하고 상태는 반환하지 않습니다. 앞선 실패 뒤에 건너뛴 보호된 읽기도 같은 결과를 가지며, 정책이나 드라이버를 호출하지 않습니다.

다른 작업의 경우 `BrowserConfirmContext`에 `call_id`, `member`, `arguments`, 현재 `state`의 사본이 들어 있습니다. `confirm_reads`를 사용하는 도구 모음의 콜백은 두 컨텍스트 타입의 유니언을 받습니다. 콜백 인수를 변경해도 디스패치되는 동작은 바뀌지 않습니다. URL 정책은 확인 전에 요청된 URL을 검사합니다. 브라우저가 어떤 도메인에 접근할 수 있는지는 드라이버가 강제해야 합니다. 리디렉션, 링크, 팝업, 하위 리소스, 다운로드, 자격 증명 격리도 드라이버가 처리해야 합니다. 페이지 내용을 신뢰할 수 없는 것으로 다루고, 페이지가 요청한다는 이유만으로 권한을 부여하지 마세요.

`confirm`은 고정된 동작 인수를 승인합니다. 여기의 `state`는 이전에 관찰한 내용이지, 문서나 포커스된 컨트롤에 대한 잠금이 아닙니다. 사람이 결정하는 동안 페이지가 이동하거나 포커스가 바뀔 수 있습니다. 특정 페이지나 컨트롤에 묶인 동의의 경우, 드라이버가 실행 시점에 원래 대상을 확인해야 합니다. 이런 흐름에서는 `key`를 비활성화하고 대상이 `None`인 `type`을 거부하세요. 둘 다 현재 포커스를 사용하기 때문입니다. 현재 브라우저 상태에 의존하는 다른 동작에도 동등한 대상 바인딩을 적용하세요.


예상된 실패이고 공유해도 안전하다면 드라이버가 `BrowserError("Element no longer exists.")`를 발생시킬 수 있습니다. 메시지는 직접 고르고, 예외 텍스트나 페이지 내용을 `BrowserError`에 전달하지 마세요. 그 밖의 드라이버 예외는 고정된 오류 메시지를 만듭니다. 유효하지 않은 상태 보고는 일관성이 없을 수 있는 상태를 모델에 보내는 대신 실행을 중단합니다. 복구 가능한 브라우저 실패는 `ok: false`와 현재 상태를 반환합니다. 실행기는 해당 응답의 이후 브라우저 호출에 대해 건너뛴 출력을 반환합니다. 관련 없는 등록된 함수는 여전히 실행하며, 다음 턴에 복구할 수 있습니다.

## 브라우저, 컴퓨터, 일반 함수 혼합하기

일반 함수는 Responses 함수 스키마와 실행기로 등록하세요.

```python
from openai.lib.responses_tool_runner import (
    AsyncRegisteredFunction,
    AsyncResponsesToolRunner,
)


async def lookup(args: dict[str, object]) -> str:
    return str(args["reference"])


registered = AsyncRegisteredFunction(
    tool={
        "type": "function",
        "name": "lookup",
        "description": "Look up a reference",
        "parameters": {
            "type": "object",
            "properties": {"reference": {"type": "string"}},
            "required": ["reference"],
            "additionalProperties": False,
        },
        "strict": True,
    },
    execute=lookup,
)
# Pass your existing AsyncComputerToolset and AsyncBrowserToolset:
runner = AsyncResponsesToolRunner(browser=browser, computer=computer, functions=[registered])
```

실행기는 디코딩된 JSON 객체를 받습니다. 실행기는 문자열이나 Responses 함수 출력 내용 리스트를 반환합니다. 함수 이름은 고유해야 하며 활성화된 브라우저 도구와 같으면 안 됩니다. 이름은 `browser_`로 시작할 수 있습니다. 러너는 실행기가 없는 호출을 거부합니다.

실행기(runner)는 모든 요청에서 `tool_choice`를 유지합니다. 항상 로컬 도구를 요구하는 선택은 실행이 끝날 수 없으므로 거부합니다. 여기에는 특정 함수나 컴퓨터 선택, 선언된 모든 도구가 로컬일 때의 `required`, 허용된 모든 도구가 로컬일 때 `mode: "required"`인 `allowed_tools`가 포함됩니다. `auto`를 사용하거나, 한 번만 강제하는 요청에는 `responses.create`를 사용하세요. 선언된 서버 도구도 허용하는 필수 선택은 계속 지원됩니다.

이미 Pydantic Responses 도구가 있다면 그 파서와 타입이 지정된 명시적 콜백을 등록하세요.
```python
from pydantic import BaseModel
from openai import pydantic_responses_function_tool
from openai.lib.responses_tool_runner import AsyncRegisteredFunction


class Lookup(BaseModel):
    reference: str


async def lookup(args: Lookup) -> str:
    return args.reference


registered = AsyncRegisteredFunction.from_tool(
    pydantic_responses_function_tool(Lookup),
    execute=lookup,
)
```
`openai.pydantic_responses_function_tool`이 반환하는 기존 SDK Responses Pydantic 래퍼를 사용하세요. `from_tool`은 실행 전에 검증하고 파싱합니다. 동기 버전은 `RegisteredFunction.from_tool`입니다. 형식이 잘못된 인수로는 실행 함수가 절대 호출되지 않습니다. 타입이 지정된 출력은 문자열이거나 유효한 Responses 함수 출력 내용 리스트여야 합니다.

`params.tools`는 웹 검색, 파일 검색, 코드 인터프리터, 이미지 생성, MCP 선언, 또는 등록된 드라이버를 위한 컴퓨터 선언 하나도 받습니다. 실행기는 완료된 서버 결과를 네이티브 기록에 유지합니다. 실패했거나, 끝나지 않았거나, 선언되지 않았거나, 일치하지 않는 서버 결과가 있으면 이후의 로컬 효과를 중단합니다. 서버 도구가 하나라도 선언되면 `eager=True`이더라도 로컬 호출은 전체 응답이 도착할 때까지 기다립니다. 이는 스트림 뒤쪽에서 실패가 도착하는 경우를 막아 줍니다. 스트림 인덱스가 듬성듬성하거나 순서가 맞지 않으면, 실행기는 완료된 응답이 출력 순서를 확인해 줄 때까지 첫 번째 빈틈 이후의 뒷부분을 모두 미룹니다. 이미 실행된 앞부분의 호출은 스트림이 실패해도 영수증을 유지합니다. 이 경계에서 `supply_outputs`는 명시적인 조기 실행 정책이 없더라도, 재정의를 허용하는 아직 시도하지 않은 일반 함수를 대체할 수 있습니다.

이 실행기는 이미지 생성 후 계속 진행하려면 저장된 응답이 필요합니다. 실행기는 요청을 보내거나 함수를 실행하기 전에 `image_generation`과 함께 쓴 `store=False`를 거부합니다. 저장이 적절하다면 `store=True`를 설정하고, 상태가 없는 단일 요청에는 `client.responses.create`를 사용하세요. 실행기가 저장을 대신 활성화하는 일은 없습니다.

MCP 승인은 `run`이나 `iterate`의 `approve_mcp(request)`를 사용합니다. 정확히 True 또는 False를 반환하세요. 비동기 실행기는 콜백을 await합니다. 실행기는 원래 요청 ID를 유지하고 응답과 짝을 지웁니다. 이후의 MCP 호출은 승인된 서버, 이름, 인수와 일치해야 합니다. 콜백이 없으면 접근이 허용되지 않습니다. SDK는 모델이 지어낸 승인 결과를 받지 않습니다. MCP 도구가 허용되면 원장(ledger)은 각 요청 전에 보류 중 체크포인트도 저장합니다. MCP 도구를 선언하는 요청은 원장의 유무와 관계없이 SDK의 자동 재시도를 비활성화합니다. 전송이 실패하거나 응답을 잃으면 새 실행을 시작하기 전에 MCP 서버를 살펴보세요. 서버가 이미 효과를 적용했을 수 있으므로 그 체크포인트는 재개할 수 없습니다. 저장된 MCP 선언은 authorization과 사용자 지정 헤더를 생략하고 서버 URL을 SHA-256 지문으로 대체합니다. 네이티브 요청은 여전히 원래 URL을 사용합니다. 교체해야 하는 자격 증명은 authorization이나 헤더에 넣으세요. URL 경로나 인식되지 않는 쿼리 값을 변경하면 정체성이 바뀌므로 새 실행이 필요합니다. 원시 MCP URL이 들어 있는 체크포인트는 재개할 수 없습니다. 그 밖의 체크포인트 입력과 출력은 애플리케이션의 비공개 데이터로 남습니다. 저장된 코드 인터프리터 선언은 자격 증명 이름과 도메인은 유지하지만 비밀 값은 지웁니다. 재개할 때 도구 구성에 현재 값을 제공하세요.

초기 입력이나 저장된 원장에 승인된 MCP 요청이 들어 있으면 `approve_mcp`를 제공하세요. 첫 번째 저장이나 API 요청 전에, 실행기는 완료된 일치하는 MCP 호출이 없는 승인마다 다시 묻습니다. 이는 원장이나 컨텍스트 예산의 유무와 관계없이 적용됩니다. 완료된 호출과 이전 거부는 그대로 유지합니다. 새 승인이 필요한데 콜백이 없으면 실행이 중단됩니다.

기본적으로 승인이 필요합니다. 실행기는 캡처한 요청에 있는 `always`, `never`, 그리고 모호하지 않은 도구 이름 승인 필터를 강제합니다. 승인이 필요한 호출은 로컬 작업을 계속하기 전에, 일치하는 이전의 승인된 요청을 참조해야 합니다. 빈 `always: {}` 또는 `never: {}` 필터는 모든 도구에 적용됩니다. 읽기 전용 필터와 모호한 필터 조합은 응답에 검증할 만한 정보가 충분하지 않으므로 API 정책으로 남습니다.

신뢰할 수 있는 OpenAI 클라이언트를 사용하세요. 사용자 지정 클라이언트 훅과 전송 계층은 도우미가 입력을 검증한 뒤에 요청과 재시도 동작을 바꿀 수 있으며, 그 변경은 애플리케이션이 책임집니다. Responses와 Decisions 실행에서 호출자가 제공한 고정된 멱등성 키는 첫 번째 요청에 적용됩니다. 이후의 턴에는 새 키가 부여되며, 한 요청의 HTTP 재시도는 그 요청의 키를 유지합니다. 실행별 요청 옵션도 신뢰할 수 있는 것으로 제공하세요. 네이티브 옵션은 검증 후에 요청 데이터를 바꿀 수 있습니다. 원장 실행은 더 좁은 범위의 옵션만 받습니다.

등록된 컴퓨터의 기본값은 `{"type": "computer"}`입니다. 컴퓨터 호출은 필수인 보류 중 안전 검사 승인과 함께 `ComputerToolset.execute`를 거칩니다. 필요에 따라 `approve_safety_checks`와 `before_action`을 실행기에 전달하세요. 이 콜백들은 컴퓨터 드라이버 메서드와 마찬가지로 선택적 키워드 전용 매개변수 `cancelled`를 받을 수 있습니다. 도우미는 콜백이 선언한 경우에만 유효한 취소 확인 함수를 전달합니다. 인수가 하나인 기존 콜백 `approve_safety_checks(call)`과 `before_action(action)`도 계속 동작합니다. 대화형 승인은 이 확인 함수를 검사해 신속하게 마무리할 수 있습니다. 콜백이 반환하거나 예외를 발생시킬 때까지 도구 모음은 사용 중 상태로 유지되며, 취소가 보고된 뒤에는 추가 동작을 수행하지 않습니다. 동기와 비동기 도구 모음은 같은 방식으로 동작합니다.

컴퓨터 승인은 동작의 고정된 인수를 대상으로 합니다. 사람이 결정하는 동안 화면이나 포커스를 고정하지는 않습니다. 동의가 특정 대상에 적용되어야 한다면 드라이버가 동작을 그 대상에 묶거나, 상태가 바뀐 뒤에는 동작을 거부해야 합니다. 컴퓨터 동작은 네트워크 접근이 제한된 격리 환경에서 실행하세요.

`ComputerToolset.run`이나 `AsyncComputerToolset.run`을 사용하는 컴퓨터 전용 루프는 Responses `context_management` 압축도 받습니다. 도우미는 계속 진행하기 전에 내용을 알 수 없는 압축 항목을 재생합니다. 이는 혼합 실행기의 로컬 `context_budget` 옵션과 다릅니다.

## 스트리밍과 중단된 동작

`runner.run(client, params, stream=True, on_event=callback)`은 기존 SDK Responses 스트림 이벤트를 보고합니다. 기본적으로 완료된 응답을 기다립니다. 디스패치하기 전에 모든 호출 이름과 ID를 검증합니다. `eager=True`는 완료된 출력 항목 이벤트가 도착하면 호출을 시작합니다. 조기 실행은 지연을 줄이지만, 이후의 스트림 실패나 알 수 없는 호출보다 먼저 동작이 끝날 수 있습니다. 실행기가 전체 응답을 검증하기 전에 완료된 항목을 실행해도 되는 경우에만 조기 실행을 활성화하세요. 이후 이벤트가 그 항목을 변경하거나 제거하면 실행기는 중단하고 실행 기록을 유지합니다. 동작을 되돌릴 수는 없습니다. 모든 동작이 전체 응답의 검증 통과를 기다려야 한다면 조기 실행을 끄거나, 조기 실행에 빈 정책을 사용하세요. 실행기는 완료된 출력 항목을 반복하지 않습니다. 성공, 예외, 취소 시 응답 스트림을 닫습니다.

`cancelled`를 동기 판별 함수로 설정하면 디스패치 전후와 스트림 이벤트 사이에 확인합니다. 중지를 요청한 뒤에는 계속 참으로 유지하세요. 이미 await 중인 콜백은 실행기가 그 판별 함수를 다시 확인하기 전에 완료되어야 합니다. 비동기 태스크 취소는 사용자 콜백이 취소 예외를 그대로 내보낼 때 `ToolRunnerCancelledError`로 전파됩니다. 이 예외는 `ToolRunnerError`와 같은 호출 ID 필드를 가진 `asyncio.CancelledError`입니다. 영수증을 살펴보려면 실행기를 호출하는 태스크 안에서 이 예외를 처리하세요. 다른 태스크가 이를 await하면 Python의 `asyncio.Task`가 취소 서브클래스를 일반 `CancelledError`로 감쌀 수 있습니다. 콜백은 태스크 취소를 잡아서 억제할 수 있습니다. 그런 콜백은 반환한 뒤의 효과를 막기 위해 지속적인 `cancelled` 판별 함수도 사용해야 합니다. `max_steps`는 Responses 요청의 수를 셉니다. 마지막 요청이 여전히 로컬 도구를 호출하면 실행기는 그 동작 전에 중단합니다. `ToolRunnerError.attempted_call_ids`에는 예외가 발생하기 전에 상태를 변경했을 수 있는 동작이 포함됩니다. `completed_call_ids`는 SDK가 출력을 만들었다는 뜻이며, 거부되거나 건너뛴 브라우저 동작을 포함할 수 있습니다. 재시도할지 결정하기 전에 둘 다 살펴보세요. 실행기는 애플리케이션 동작을 재시도하지 않습니다. 오류 메시지는 불완전한 응답이나 일치하지 않는 스트림 출력 같은 고정된 SDK 검증 실패를 식별합니다. API 호출, 드라이버, 파서, 체크포인트 저장소의 오류는 일반적인 메시지를 유지합니다.

브라우저 및 컴퓨터 도구 모음과 두 실행기는 비동기 변형을 포함해 동기 `close()`를 제공합니다. 이 메서드는 새 호출을 중단하고, 활성 호출이 있으면 `{"status": "draining"}`을, 없으면 `{"status": "closed"}`를 반환합니다. 드라이버를 정리하기 전에 활성 호출을 await하거나 다른 방법으로 끝내세요. 도우미는 호출자가 소유한 드라이버를 닫지 않습니다. 활성 상태인 같은 도우미에 대한 호출은 동작을 섞는 대신 사용 중으로 실패합니다. 별도의 드라이버 세션에는 별도의 도우미를 사용할 수 있습니다. 비동기 취소를 반복해도 이미 시작된 독립 함수는 반환 전에 끝까지 실행됩니다.

`ToolDiagnostic` 이벤트를 받으려면 실행기나 도구 모음에 `on_diagnostic=callback`을 전달하세요. 이 콜백은 두 Python 변형 모두에서 동기이며 None을 반환해야 합니다. 비동기 로깅은 직접 예약하세요. 콜백의 실패는 동작의 승인이나 결과를 바꿀 수 없습니다. 이벤트에는 `api`, `stage`, `reason`, `duration_ms`, `call_id`, `member`, `usage`가 들어 있습니다. 원시 인수, 페이지 텍스트, URL, 스크린샷, 자격 증명, 예외 텍스트는 제외됩니다. 파싱된 응답이 제공하면 usage에 네이티브 토큰 수가 들어 있고, 그렇지 않으면 None입니다. Decisions는 디스패치 전에 선택한 후보 ID를 내보내므로 동작이 실패해도 유용한 추적이 남습니다. 내보내는 로그에서는 호출자가 고른 ID를 민감할 수 있는 정보로 다루세요.

명시적인 입력 기록을 사용하세요. `previous_response_id`, `conversation`, `background`, `params.stream`은 거부되며, 스트리밍은 `run()`에서 선택하세요. 요청 옵션은 `client.with_options(...)`로 적용할 수 있습니다.

## 조기에 실행할 수 있는 도구 선택하기

전체 응답을 검사하기 전의 실행을 제한하려면 실행기를 생성할 때 `early_execution`을 설정하세요.

```python
runner = AsyncResponsesToolRunner(
    browser=browser,
    functions=[registered],
    early_execution={"functions": ["browser_get_page_text"], "computer": False},
)
response = await runner.run(client, params, stream=True, eager=True)
```

노출된 `browser_` 이름을 포함해 등록된 함수의 와이어 이름을 사용하세요. 별도의 `computer` 불리언은 네이티브 컴퓨터 디스패처를 선택하며, `computer`라는 이름의 일반 함수는 여전히 함수입니다. 알 수 없거나 중복된 이름과 유효하지 않은 정책은 생성 시 실패합니다. 실행기는 선택 항목을 복사하므로 나중에 호출자가 변경해도 영향을 받지 않습니다.

이 정책은 `stream`과 `eager`가 모두 활성화된 경우에만 적용됩니다. 생략하거나 None을 전달하면 전면적인 조기 실행이 유지됩니다. 빈 딕셔너리는 모든 로컬 도구를 미룹니다. 처음으로 미뤄진 도구는 조기 실행 대상으로 선택된 도구를 포함해 이후의 모든 항목을 원래 순서대로 보류합니다. `run()`은 자동으로 진행합니다. `iterate()`에서는 진행하기 전에 완료된 턴을 살펴보세요. 그 경계에서 이터레이터를 닫으면 미뤄진 도구가 실행되지 않고 다음 요청도 전송되지 않습니다.

이미 허용된 각 조기 호출에 대해 `run()`이나 `iterate()`에 `before_early_call(call)`을 전달하세요. `"execute"` 또는 `"defer"`를 반환합니다. 비동기 실행기는 이 콜백을 await합니다. 콜백은 사본을 받으므로 인수나 ID를 편집해도 동작은 바뀌지 않습니다. 이 훅은 `early_execution` 밖의 이름을 활성화할 수 없습니다. 미루기를 선택하면 전체 검사가 끝날 때까지 나머지 뒷부분이 보류됩니다. 서버 도구는 로컬 효과 전에 항상 이 완료된 응답 경계를 강제합니다.

`independent=True`는 변경 가능한 상태를 공유하지 않고 서로 간에 순서가 필요 없는, 등록된 일반 함수에만 선언하세요. `run()`이나 `iterate()`의 `max_concurrent_calls`를 양의 정수로 설정하세요(기본값 2). 창이 가득 찰 때마다 실행기는 허용된 모든 호출을 기다리고, 출력을 원래 순서로 기록한 다음에야 스트림 이벤트를 더 읽습니다. 한도가 1이면 이 호출들을 순차적으로 실행합니다. 이 한도는 원장이 없고 독립으로 선언된 조기 호출에만 적용됩니다. 원장이 없는 로컬 전용 조기 실행에서는 이 함수들이 겹쳐 실행될 수 있습니다. 브라우저 호출, 컴퓨터 호출, 의존 함수, 미루기, 완료된 턴은 시작된 모든 함수를 기다립니다. 실행기는 출력을 원래 호출 순서로 쓰고, 실패 후에도 완료된 형제 호출을 모두 보고합니다. 원장이 있으면 허용 순서와 영수증 순서를 유지하기 위해 순차적으로 실행합니다. 두 `from_tool` 변형 모두 `independent`를 받습니다. 기본값은 여전히 순차 실행입니다.

이 정책은 권한이 아니라 시점을 바꿉니다. 브라우저 확인과 네이티브 안전/동작 검사는 여전히 각 효과 전에 실행됩니다. 이후의 거부나 스트림 실패가 있어도 앞선 효과는 남을 수 있습니다. 제공된 출력은 재정의를 명시적으로 허용하는, 아직 시도하지 않은 일반 함수만 대체할 수 있으며, 브라우저 호출이나 네이티브 컴퓨터 호출은 대체할 수 없습니다. 미뤄진 작업이 있는 저장된 제안은 재개 가능한 완료 경계가 아닙니다. 동기 실행기도 같은 규칙을 따릅니다.

## 각 요청에 보내는 네이티브 입력 제한하기

`run()`이나 `iterate()`에 `context_budget`을 전달하세요. 원장은 선택 사항입니다.

로컬 효과 전후의 저장을 포함해, 모든 저장은 분리된 완전한 체크포인트를 받습니다. 저장소 한도와 보존 정책은 애플리케이션이 책임집니다. 배치가 크거나 기록이 길면 스냅샷이 커지면서 누적 복사 및 저장 작업이 제곱으로 늘어날 수 있습니다. `context_budget`은 다음 API 입력을 제한할 뿐, 원장 저장소나 그 스냅샷 작업을 제한하지 않습니다.

중단된 보류 중 체크포인트에는 마지막으로 저장된 앞부분이 들어 있습니다. 이후의 텍스트와 시도하지 않은 제안은 빠져 있을 수 있으며, 재생을 승인하지 않습니다. 효과 전후에 저장된 체크포인트에는 관찰된 앞부분 전체와 실행 기록이 포함됩니다.

온전한 쌍과 보류 중 효과에 대한 같은 규칙이 메모리 내 실행에도 적용됩니다.

```python
from openai.lib.responses_tool_runner import ContextBudgetDecision, ContextBudgetSnapshot


def select_completed_results(snapshot: ContextBudgetSnapshot) -> ContextBudgetDecision:
    return {
        "drop_call_ids": snapshot["eligible_call_ids"],
        "summary": "Older tool outputs remain in the application's full ledger.",
    }


response = await runner.run(
    client,
    params,
    context_budget={
        "max_input_bytes": 240_000,
        "max_input_images": 3,
        "keep_recent_screenshots": 1,
        "compact": select_completed_results,
    },
)
```

실행기는 입력 배열을 압축된 UTF-8 JSON으로 측정합니다. 메시지와 함수 출력의 `input_image` 블록, 그리고 각 네이티브 컴퓨터 스크린샷을 셉니다. 이미지는 파일 ID나 원격 URL로 지정하더라도 셉니다. 실행기는 원격 내용을 가져오지 않습니다. 이 한도는 입력 바이트와 이미지를 대상으로 하며, 토큰, 디코딩된 이미지 크기, 전체 HTTP 본문, 원장 크기, 지출은 다루지 않습니다.

한도를 초과할 요청을 보내기 전에 실행기는 정책을 한 번 호출합니다. 먼저 이전의 모든 도구 호출이 완료되었는지 확인합니다. 스냅샷은 사본이므로 변경해도 실행기의 기록은 바뀌지 않습니다. `eligible_call_ids`에서 ID를 고르세요. SDK는 선택된 각 호출과 그에 대응하는 출력을 이 요청에서 제거합니다. 다른 모든 항목은 원래 순서를 유지합니다.

SDK는 메시지, 추론, 등록된 브라우저의 최신 상태, 최신 네이티브 컴퓨터 쌍을 항상 유지합니다. 안전 검사가 있는 컴퓨터 호출과 요청된 개수의 최근 스크린샷(기본값 1)도 유지합니다. 일반 함수의 이미지도 이미지 한도에 포함되지만, 등록된 브라우저의 스크린샷으로 인정되지는 않습니다.

SDK는 생략된 각 호출 ID, 도구 종류, 그리고 함수의 경우 이름이 담긴 영수증을 추가합니다. 선택적으로 제공한 요약은 별도의 사용자 메시지로 나타납니다. 두 메시지 모두 바이트 한도에 포함됩니다. 이 메시지들은 승인을 부여하거나 외부 동작이 성공했음을 증명할 수 없습니다. 실행기는 전체 기록과 영수증을 메모리에 유지하며, 제거된 호출 ID가 다시 나타나면 거부합니다. 원장이 있으면 14개 필드 모두가 원래의 전체 기록도 유지합니다. 새 ID로 기술된 동일한 실제 동작은 감지할 수 없습니다.

필요한 정책이 없거나, 유효하지 않거나, 여전히 한도를 넘는 입력을 만들면 실행기는 중단합니다. 새 요청 허용을 저장하지 않고, HTTP 요청을 보내지 않으며, 도구를 더 실행하지 않습니다. 보류 중인 작업, 거부, 불확실한 효과는 압축할 수 없습니다. 이터레이터를 닫아도 정책은 호출되지 않습니다.

동기 콜백은 결정을 직접 반환해야 합니다. 비동기 실행기는 어웨이터블도 받습니다. 확실하게 취소하려면 지속적인 `cancelled` 판별 함수를 사용하세요. Python 태스크 취소를 억제하는 콜백은 실행기가 마무리되기 전에 완료되어야 합니다.

예산은 해당 호출에만 적용됩니다. 원장에서 재개할 때 다시 제공하세요. 생략하면 기존의 전체 기록 동작이 유지됩니다. 원래 원장의 `max_steps`/`consumed_requests` 한도는 여전히 적용됩니다. 자동 잘라내기와 비어 있지 않은 `context_management`는 함께 사용할 수 없습니다. 예산 모드에서 지정하지 않은 truncation은 `disabled`가 됩니다. 예산 모드에는 `input`에 내장 리스트나 문자열을 쓰는 것을 포함해 평범한 네이티브 요청 데이터가 필요하며, 사용자 지정 컨테이너는 읽기 전에 거부합니다. None이거나 생략하면 예산 없이 현재 동작을 유지합니다.

`context_budget`이 없으면 실행기는 네이티브 Responses `context_management` 압축도 받습니다. 필수 항목 필드를 확인하고, 저장된 실행을 재개할 때를 포함해 암호화된 내용을 변경 없이 재생합니다. 두 모드를 함께 사용하지 마세요.

최종이 아닌 `ResponsesRunnerTurn`에서 일시 중지했을 때는 진행하기 전에 `turn.append_user_text("Focus on the current tab.")`을 호출하세요. 실행기는 그 턴의 도구와 영수증이 끝난 뒤 텍스트를 일반 사용자 메시지로 추가합니다. 비어 있지 않은 텍스트만 받습니다. JSON처럼 보이는 텍스트도 사용자 텍스트로 남으며, 승인이나 도구 결과를 제공할 수 없습니다. 예산과 전체 단계 수는 계속 이어집니다. 닫힌 턴, 오래된 턴, 최종 턴은 새 텍스트를 거부합니다.

## Decisions로 보호된 동작 선택하기

애플리케이션이 사용 가능한 모든 동작을 직접 열거할 수 있다면 `DecisionsToolRunner`나 `AsyncDecisionsToolRunner`를 사용하세요. Decisions는 제공한 설명 중에서 선택합니다. 브라우저 호출을 생성하거나, 컴퓨터 안전 검사를 반환하거나, 동작을 승인하지 않습니다. 애플리케이션이 수행해도 되는 동작만 제공하세요. 효과를 일으키기 전에 실행 함수에서 URL 정책과 승인 정책을 강제하세요.

각 요청은 제공한 관찰만 받습니다. 다른 탭에서 읽은 규칙처럼 선택에 필요한 이전 페이지 내용을 포함하세요. 저장한 텍스트의 크기를 제한하고 현재 요소 참조와 분리해 두세요. 동작을 실행하기 전에 참조를 갱신하세요.

여러 단계로 이루어진 작업에서는 마지막으로 완료된 동작과 그 이전의 크기가 제한된 페이지 텍스트를 포함하세요. 그 텍스트는 동작을 만들 때 사용한 것과 같은 검증된 읽기에서 캡처하세요. 도구가 성공을 보고한 뒤에만 저장하고, 새 작업에서는 재설정하세요. 브라우저 핸들은 실행 함수 안에 두고 별도의 선택 ID를 사용하세요. 도구가 거부하거나 실패하면 오류로 실행 함수를 중단하세요. Fieldwork 데모는 로컬 예행연습을 사용하고 저장된 예약을 독립적으로 확인합니다.

```python
from openai import AsyncOpenAI
from openai.lib.decisions_tool_runner import (
    AsyncDecisionCandidate,
    AsyncDecisionsToolRunner,
    DecisionObservation,
)


async def complete(model: str, task: str, page) -> str:
    async def observe() -> DecisionObservation:
        return await page.locator("body").inner_text()

    async def candidates(observation: DecisionObservation) -> list[AsyncDecisionCandidate]:
        async def mark_reviewed() -> None:
            # Check the current page URL and request permission here when needed.
            await page.get_by_role("button", name="Mark reviewed").click()

        return [
            {"id": "review", "description": "Mark the document reviewed", "execute": mark_reviewed},
            {"id": "done", "description": "The document is already reviewed", "done": True},
        ]

    async def verify(observation: DecisionObservation) -> bool:
        return await page.get_by_text("Review recorded", exact=True).is_visible()

    async with AsyncOpenAI() as client:
        result = await AsyncDecisionsToolRunner(
            observe=observe,
            candidates=candidates,
            verify=verify,
        ).run(client, {"model": model, "input": task}, max_steps=8)
    return result["status"]
```

`observe`는 텍스트를 반환하거나, `input_text`와 인라인 `input_image` 파트로 이루어진 생성된 Decisions 이터러블을 반환합니다. 외부 이미지 URL과 파일 ID는 지원되지 않습니다. 실행기는 관찰을 콜백에 전달하기 전에 스냅샷을 소유합니다. 각 단계는 도구 기록을 재생하지 않고 작업과 현재 관찰만 사용합니다. 후보에는 고유한 ID와 설명이 필요합니다. 정확히 하나의 후보가 `done: True`이고 실행 함수가 없어야 합니다. 다른 모든 후보에는 호출 가능한 실행 함수가 필요합니다. done 항목 하나만 있으면 API 요청 없이 로컬에서 끝나며, 그렇지 않으면 후보가 2~255개 있어야 합니다.

새로운 관찰에 대해 `verify`가 정확히 `True`를 반환할 때만 `status="verified"`가 됩니다. 검증기가 없으면 done은 `"unverified"`가 됩니다. 모델의 거부는 `"refused"`가 됩니다. 검증에 실패한 뒤에도 요청이 남아 있으면 다시 선택할 수 있습니다. done만 있는 검증이 실패하면 즉시 중단합니다. `max_steps`는 실제 Decisions 요청의 수를 셉니다. 마지막 요청에서 선택된 동작은 실행되지 않습니다.

결과에는 네이티브 `decisions`, `attempted_candidate_ids`, `completed_candidate_ids`가 담깁니다. `DecisionsToolRunnerError`나 비동기 `DecisionsToolRunnerCancelledError`에는 ID 증거와 고정된 `reason`이 담깁니다. 실행 함수가 상태를 변경한 뒤 실패하면 그 ID는 완료된 것이 아니라 시도된 것입니다. 재시도할지 결정하기 전에 이 필드들을 살펴보세요. 협력적 취소에는 `cancelled`를, 요청 옵션에는 `client.with_options(...)`를 사용하세요. 실행 매개변수는 `model`, 작업 문자열 `input`, 선택적 `safety_identifier`이며, Responses 플래그와 스트리밍은 거부됩니다. Decisions 접근 오류나 모델 오류가 자동으로 Responses로 넘어가는 일은 없습니다.

## 호스팅 환경

브라우저 및 데스크톱 드라이버의 통합과 소유권 규칙은 [공급자 연결](browser-providers.md)을 참고하세요.
