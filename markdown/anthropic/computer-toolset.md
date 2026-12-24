<!-- 원문: https://github.com/anthropics/anthropic-sdk-python/blob/v2.25.0/computer-toolset.md | Anthropic SDK 2.25.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 컴퓨터 도구 모음

`computer_toolset_20260801`은 모델에 여러 데스크톱 도구(`screenshot`, `left_click`, `type`, …)를 제공하는 하나의 `tools[]` 항목이며, SDK의 식별자에서는 이 도구들을 *멤버*라고 부릅니다. SDK는 데스크톱 드라이버를 제공하지 않습니다. `BetaAbstractComputerToolset20260801`을 서브클래싱하고 백엔드가 지원하는 도구를 구현해야 합니다.

## 빠른 시작

```py
from anthropic import Anthropic
from my_desktop import MyDesktop, confirm  # both shown below

with MyDesktop(backend, confirm=confirm) as desktop:
    runner = Anthropic().beta.messages.tool_runner(
        model="claude-sonnet-5-6",
        max_tokens=1024,
        tools=[desktop],
        messages=[{"role": "user", "content": "Open the calculator and compute 17 * 23."}],
    )
    for message in runner:
        print(message)
```

- 데스크톱은 직접 닫아야 합니다. 러너([tools.md](tools.md#tool-runner))는 데스크톱을 닫지 않습니다.
- 러너는 턴의 컴퓨터 동작을 순서대로 실행하고, 실패하거나 거부된 첫 번째 동작에서 멈춥니다. 턴의 다른 도구는 계속 실행됩니다.

러너 없이 사용하려면 `client.beta.messages.create()`의 `tools`에 `desktop`을 전달하고, 답변(아래의 `message`)에 있는 각 컴퓨터 `tool_use`에 `desktop.tool_result(tool_use)`로 응답하세요. 거부나 실패는 `is_error` 결과로 돌아오며, 그러면 루프는 그 턴의 이후 컴퓨터 동작을 실행하면 안 됩니다.

```py
from anthropic.types.beta import BetaToolResultBlockParam

uses = [b for b in message.content if b.type == "tool_use" and b.toolset_name == desktop.toolset_name]
results: list[BetaToolResultBlockParam] = []
for use in uses:
    if results and results[-1].get("is_error"):  # a skipped tool_use still needs a result
        results.append({
            "type": "tool_result", "tool_use_id": use.id, "toolset_name": use.toolset_name, "is_error": True,
            "content": "Not executed: an earlier computer action in this turn failed.",
        })
    else:
        results.append(desktop.tool_result(use))
```

## 드라이버 구현하기

```py
from anthropic.tools.computer import BetaAbstractComputerToolset20260801, BetaScreenshotResult, BetaToolsetCallContext
from anthropic.types.beta import BetaComputerLeftClickInput, BetaComputerScreenshotInput, BetaComputerTypeInput

class MyDesktop(BetaAbstractComputerToolset20260801):
    def __init__(self, backend, **options):
        super().__init__(**options)
        self.backend = backend  # whatever reaches your desktop: a VNC client, a remote-desktop API, xdotool

    def screenshot(self, context: BetaToolsetCallContext, input: BetaComputerScreenshotInput) -> BetaScreenshotResult:
        return BetaScreenshotResult(data=self.backend.png_base64())

    def left_click(self, context: BetaToolsetCallContext, input: BetaComputerLeftClickInput) -> None:
        self.backend.click(input.coordinate, input.text)  # see Coordinates

    def type(self, context: BetaToolsetCallContext, input: BetaComputerTypeInput) -> None:
        self.backend.type(input.text)

    def close(self) -> None:
        super().close()  # first: it waits for calls in flight
        self.backend.close()
```

백엔드가 지원하는 도구를 재정의하세요: `key`, `hold_key`, `type`, `cursor_position`, `mouse_move`, `left_mouse_down`, `left_mouse_up`, `left_click`, `left_click_drag`, `right_click`, `middle_click`, `double_click`, `triple_click`, `scroll`, `wait`, `screenshot`, `zoom`. `input`은 `anthropic.types.beta`의 파싱된 `BetaComputer<Tool>Input`이며, 그 독스트링이 도구의 계약입니다. 재정의하지 않은 도구는 API에 `enabled: false`로 전송됩니다. `AsyncAnthropic`에는 `BetaAsyncAbstractComputerToolset20260801`을 서브클래싱하세요. 이 클래스의 도구와 `close`는 `async def`입니다.

- **결과.** `screenshot`과 `zoom`은 `BetaScreenshotResult`를, `cursor_position`은 `BetaComputerCursorPositionResult`를 반환합니다. 다른 모든 도구는 아무것도 반환하지 않거나 모델을 위한 텍스트 한 줄을 반환합니다. SDK는 이미지 크기를 조정하지 않으며, API는 [모델의 이미지 한도](https://platform.claude.com/docs/en/agents-and-tools/tool-use/computer-use-tool#handle-coordinate-scaling-for-higher-resolutions)를 넘는 이미지를 거부합니다. `zoom` 영역은 크기를 조정한 스크린샷이 아니라 디스플레이 해상도에서 캡처하세요.
- **좌표.** 모델이 보내는 모든 좌표는 디스플레이나 `zoom` 이미지가 아니라 전체 스크린샷의 픽셀 단위입니다. 드라이버는 이를 디스플레이 픽셀로 변환하고, `cursor_position`은 스크린샷 픽셀(`int`로 반올림)로 다시 보고하며, 세션 동안 캡처 크기를 고정해야 합니다.
- **입력값.** SDK는 `input`의 타입만 확인하고 값은 확인하지 않습니다. 디스플레이 밖의 좌표(범위 안으로 맞추지 마세요)와, 백엔드가 따르면 안 되는 `duration`, `repeat`, `scroll_amount`에는 `ToolError`를 발생시키세요.
- **오류.** 도구가 `ToolError`(`anthropic.tools`에 있음)나 다른 예외를 발생시키면 모델은 그 텍스트를 가려지지 않은 상태로 읽고 실행은 계속됩니다. 오류 텍스트는 고정된 문구로 유지하세요. 예외 메시지에는 화면 내용, 호스트 이름, 세션 토큰이 담길 수 있습니다. 코드나 옵션의 실수를 나타내는 `ToolsetUsageError`는 전파되어 실행을 중단합니다.
- **API 없이 시험하기.** 직접 만든 `BetaToolUseBlock`(`anthropic.types.beta`에 있음)을 `tool_result()`에 전달하세요: `desktop.tool_result(BetaToolUseBlock(type="tool_use", id="toolu_1", toolset_name="computer", name="left_click", input={"coordinate": [640, 360]}))`.

## 옵션

- `configs={"zoom": {"enabled": False}}`는 도구를 끕니다.
- `tool_configs={"cache_control": {"type": "ephemeral"}}`는 `tools[]` 항목에 `cache_control`을 설정합니다.
- `confirm=confirm`은 각 호출이 실행되기 전에 물으며, `True`만 승인으로 처리됩니다. 다른 응답은 모두 호출을 거부하고, 예외도 마찬가지입니다(거부 문구를 정하려면 `ToolError`를 발생시키세요). 이것이 없으면 클릭을 포함해 아무것도 묻지 않습니다. `type`, `key`, `hold_key`가 활성화되어 있는 동안에는 생성자가 이를 요구합니다. 이들을 꺼도 키 입력이 막히지는 않습니다. 클릭, 스크롤, 드래그의 `text`가 여전히 드라이버에 도달하기 때문입니다. 승인자에게 도구와 그 입력을 보여 주고, 보이지 않는 문자는 모두 이스케이프하세요. 모델이 화면 내용을 그대로 전달하고 있을 수 있으며, 승인자가 읽는 것이 실제로 실행되는 것이어야 합니다.

```py
import json
from anthropic.tools.computer import BetaComputerConfirmContext

def confirm(context: BetaComputerConfirmContext) -> bool:
    # the `text` of a click, scroll or drag can press any key
    if context.member not in {"type", "key", "hold_key"} and not getattr(context.input, "text", None):
        return True
    # json.dumps escapes every non-ASCII and control character
    return ask_user(f"Allow {context.member}?\n{json.dumps(context.input.to_dict(), indent=2)}")
```

**훅.** 모든 호출의 앞뒤에서 코드를 실행하려면 `execute(context, name, input)`을 재정의하고 `super().execute(...)`를 호출하세요. 모든 호출을 원격 데스크톱으로 전달하려면 `super()`를 건너뛰세요. 이 훅은 `confirm` 뒤에 실행되므로, 여기서 변경한 입력은 아무것도 검사하지 않습니다. `execute`를 재정의하면 모든 도구가 제공되는 것으로 표시되어 전부 모델에 제공됩니다. 제공하지 않는 도구는 `configs`에서 끄세요.

## 컴퓨터 도구 모음을 안전하게 실행하기

화면에 있는 것이 모델을 유도합니다. 페이지, 문서, 메시지는 모델이 엉뚱한 창에 입력하게 하거나 중대한 결과를 낳는 동작을 일으키게 하려 할 수 있습니다. 일회용 머신이 아닌 환경에서 드라이버를 실행하기 전에 다음을 수행하세요.

1. **데스크톱을 격리하세요.** 세션마다 하나의 컨테이너나 VM에서 실행하세요. 자격 증명이나 호스트 마운트를 두지 않고, 작업에 필요한 호스트로만 송신을 허용하세요. 모델 루프, 도구 모음, API 키는 그 밖에 두세요.
2. **중대한 동작은 `confirm`으로 통제하세요.** `confirm`은 도구와 그 입력을 보지만 클릭이 화면에서 무엇을 하는지는 보지 못합니다. 데스크톱에 전송, 결제, 삭제를 할 수 있는 애플리케이션이 있다면 클릭도 사람이 승인하게 하세요. 터미널, 실행 대화 상자, 런처에 포커스가 있으면 입력한 내용은 무엇이든 명령으로 실행됩니다. 클릭, 스크롤, 드래그의 `text`는 어떤 키든 누를 수 있으므로 이 호출들도 물으세요.
3. **화면을 신뢰할 수 없는 것으로 다루세요.** 화면 내용, 창 제목, 클립보드 텍스트를 검사 없이 실행하거나, 신뢰하는 것으로 저장하거나, 전달하지 마세요.
