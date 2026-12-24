<!-- 원문: https://docs.python.org/3.15/library/tkinter.dnd.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# `tkinter.dnd` — 드래그 앤드 드롭 지원

**소스 코드:** [Lib/tkinter/dnd.py](https://github.com/python/cpython/tree/3.15/Lib/tkinter/dnd.py)

---

참고

이것은 실험적이며 Tk DND로 대체될 때 폐지될 예정입니다.

`tkinter.dnd` 모듈은 단일 응용 프로그램 안에서, 같은 창 안이나 창 사이에서 객체에 대한 드래그 앤드 드롭 지원을 제공합니다. 객체를 드래그할 수 있게 하려면, 드래그 앤드 드롭 프로세스를 시작하는 이벤트 바인딩을 만들어야 합니다. 일반적으로, 여러분이 작성한 콜백 함수에 ButtonPress 이벤트를 바인딩합니다([바인딩과 이벤트](tkinter.md#bindings-and-events)를 참조하세요). 이 함수는 [`dnd_start()`](#tkinter.dnd.dnd_start "tkinter.dnd.dnd_start")를 호출해야 하는데, 여기서 *source*는 드래그할 객체이고, *event*는 호출을 일으킨 이벤트(콜백 함수의 인자)입니다.

대상 객체는 다음과 같이 선택됩니다:

1. 마우스 아래 영역에서 대상 위젯을 하향식으로 검색합니다:

   - 대상 위젯에는 콜러블 *dnd_accept* 어트리뷰트가 있어야 합니다;
   - *dnd_accept*가 없거나 `None`을 반환하면, 검색은 부모 위젯으로 이동합니다;
   - 대상 위젯을 찾지 못하면, 대상 객체는 `None`입니다.
2. `<old_target>.dnd_leave(source, event)`를 호출합니다.
3. `<new_target>.dnd_enter(source, event)`를 호출합니다.
4. 드롭을 알리기 위해 `<target>.dnd_commit(source, event)`를 호출합니다.
5. 드래그 앤드 드롭의 끝을 알리기 위해 `<source>.dnd_end(target, event)`를 호출합니다.

**class tkinter.dnd.DndHandler(*source*, *event*)**
  *DndHandler* 클래스는 이벤트 위젯의 루트에서 Motion과 ButtonRelease 이벤트를 추적하는 드래그 앤드 드롭 이벤트를 처리합니다.

  **cancel(*event=None*)**
    드래그 앤드 드롭 프로세스를 취소합니다.

  **finish(*event*, *commit=0*)**
    드래그 앤드 드롭 기능의 끝을 실행합니다.

  **on_motion(*event*)**
    드래그가 수행되는 동안 마우스 아래 영역에서 대상 객체를 검사합니다.

  **on_release(*event*)**
    릴리즈 패턴이 트리거 될 때 드래그의 끝을 알립니다.

**tkinter.dnd.dnd_start(*source*, *event*)**
  드래그 앤드 드롭 프로세스를 위한 팩토리 함수. 드래그를 관리하는 [`DndHandler`](#tkinter.dnd.DndHandler "tkinter.dnd.DndHandler") 인스턴스를 반환하거나, 드래그를 시작할 수 없으면 `None`을 반환합니다.

더 보기

[바인딩과 이벤트](tkinter.md#bindings-and-events)
