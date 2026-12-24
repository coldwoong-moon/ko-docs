<!-- 원문: https://docs.python.org/3.15/library/curses.panel.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# `curses.panel` — curses 용 패널 스택 확장

---

패널은 깊이 기능이 추가된 창이라서, 서로의 위에 쌓을 수 있으며, 각 창의 보이는 부분만 표시됩니다. 패널을 추가하고, 스택에서 위나 아래로 옮기고, 제거할 수 있습니다.

## 함수

`curses.panel` 모듈은 다음 예외를 정의합니다:

**exception curses.panel.error**
  curses panel 라이브러리 함수가 에러를 반환할 때 발생하는 예외.

`curses.panel` 모듈은 다음 함수를 정의합니다:

**curses.panel.bottom_panel()**
  패널 스택에서 최하단 패널을 반환합니다.

**curses.panel.new_panel(*win*)**
  패널 객체를 주어진 창 *win*과 연관시키고 새 패널을 패널 스택의 맨 위에 놓은 다음 그 패널 객체를 반환합니다. 반환된 패널 객체를 명시적으로 참조하고 있어야 함에 주의하세요. 그렇지 않으면, 패널 객체는 가비지 수거되어 패널 스택에서 제거됩니다.

**curses.panel.top_panel()**
  패널 스택의 최상단 패널을 반환합니다.

**curses.panel.update_panels()**
  패널 스택이 변경된 후 가상 화면을 갱신합니다. 이것은 [`curses.doupdate()`](curses.md#curses.doupdate "curses.doupdate")를 호출하지 않아서, 여러분이 직접 해야 합니다.

## 패널 객체

**class curses.panel.panel**
  위의 [`new_panel()`](#curses.panel.new_panel "curses.panel.new_panel")이 반환하는 패널 객체는 쌓이는 순서가 있는 창입니다. 패널에는 항상 내용을 결정하는 창이 연관되어 있고, 패널 메서드는 패널 스택에서 창의 깊이를 책임집니다.

  패널 객체에는 다음과 같은 메서드가 있습니다:

**panel.above()**
  현재 패널 위의 패널을 반환합니다.

**panel.below()**
  현재 패널 아래의 패널을 반환합니다.

**panel.bottom()**
  패널을 스택 맨 아래로 밉니다.”

**panel.hidden()**
  패널이 숨겨져 있으면 (보이지 않으면) `True`를, 그렇지 않으면 `False`를 반환합니다.

**panel.hide()**
  패널을 숨깁니다. 이것은 객체를 삭제하지 않고, 화면의 창을 보이지 않게 합니다.

**panel.move(*y*, *x*)**
  패널을 화면 좌표 `(y, x)`로 이동합니다.

**panel.replace(*win*)**
  패널과 연관된 창을 창 *win*으로 변경합니다.

**panel.set_userptr(*obj*)**
  패널의 사용자 포인터를 *obj*로 설정합니다. 이것은 임의의 데이터를 패널과 연관시키는 데 사용되며, 임의의 파이썬 객체가 될 수 있습니다.

**panel.show()**
  (숨겨져 있을 수도 있는) 패널을 표시하고, 패널 스택의 맨 위에 놓습니다.

**panel.top()**
  패널을 스택 맨 위로 밉니다.

**panel.userptr()**
  패널의 사용자 포인터를 반환합니다. 이것은 임의의 파이썬 객체일 수 있습니다.

**panel.window()**
  패널과 연관된 창 객체를 반환합니다.
