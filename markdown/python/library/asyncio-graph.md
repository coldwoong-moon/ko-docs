<!-- 원문: https://docs.python.org/3.15/library/asyncio-graph.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# 호출 그래프 인트로스펙션

**소스 코드:** [Lib/asyncio/graph.py](https://github.com/python/cpython/tree/3.15/Lib/asyncio/graph.py)

---

asyncio에는 실행 중인 *코루틴*이나 *태스크*, 또는 일시 중단된 *퓨처*의 전체 호출 그래프를 추적하는 강력한 런타임 호출 그래프 인트로스펙션 유틸리티가 있습니다. 이러한 유틸리티와 하부 장치는 파이썬 프로그램 안에서 사용하거나 외부 프로파일러와 디버거에서 사용할 수 있습니다.

더 보기

**[명령 줄 인트로스펙션 도구](asyncio-tools.md#asyncio-introspection-tools)**
  실행 중인 다른 파이썬 프로세스의 태스크를 검사하는 명령 줄 도구.

버전 3.14에 추가.

**asyncio.print_call_graph(*future=None*, */*, *, *file=None*, *depth=1*, *limit=None*)**
  현재 태스크 또는 제공된 [`Task`](asyncio-task.md#asyncio.Task "asyncio.Task")나 [`Future`](asyncio-future.md#asyncio.Future "asyncio.Future")의 비동기 호출 그래프를 인쇄합니다.

  이 함수는 최상위 프레임에서 시작하여 호출 지점을 향해 내려가며 항목을 인쇄합니다.

  이 함수는 선택적 *future* 인자를 받습니다. 전달하지 않으면, 현재 실행 중인 태스크가 사용됩니다.

  이 함수를 *현재 태스크*에 대해 호출하면, 선택적 키워드 전용 *depth* 인자를 사용하여 스택의 맨 위에서 지정된 수의 프레임을 건너뛸 수 있습니다.

  선택적 키워드 전용 *limit* 인자를 제공하면, 결과 그래프의 각 호출 스택은 최대 `abs(limit)`개의 항목만 포함하도록 잘립니다. *limit*가 양수이면, 호출 지점에 가장 가까운 항목이 남습니다. *limit*가 음수이면, 맨 위의 항목들이 남습니다. *limit*가 생략되거나 `None`이면, 모든 항목이 표시됩니다. *limit*가 `0`이면, 호출 스택은 전혀 인쇄되지 않고 “awaited by” 정보만 인쇄됩니다.

  *file*이 생략되거나 `None`이면, 함수는 [`sys.stdout`](sys.md#sys.stdout "sys.stdout")으로 인쇄합니다.

  **예:**

  다음 파이썬 코드는:

  ```python
  import asyncio

  async def test():
      asyncio.print_call_graph()

  async def main():
      async with asyncio.TaskGroup() as g:
          g.create_task(test(), name='test')

  asyncio.run(main())
  ```

  다음과 같이 인쇄합니다:

  ```python
  * Task(name='test', id=0x1039f0fe0)
  + Call stack:
  |   File 't2.py', line 4, in async test()
  + Awaited by:
     * Task(name='Task-1', id=0x103a5e060)
        + Call stack:
        |   File 'taskgroups.py', line 107, in async TaskGroup.__aexit__()
        |   File 't2.py', line 7, in async main()
  ```

**asyncio.format_call_graph(*future=None*, */*, *, *depth=1*, *limit=None*)**
  [`print_call_graph()`](#asyncio.print_call_graph "asyncio.print_call_graph")와 비슷하지만, 문자열을 반환합니다. *future*가 `None`이고 현재 태스크가 없으면, 함수는 빈 문자열을 반환합니다.

**asyncio.capture_call_graph(*future=None*, */*, *, *depth=1*, *limit=None*)**
  현재 태스크 또는 제공된 [`Task`](asyncio-task.md#asyncio.Task "asyncio.Task")나 [`Future`](asyncio-future.md#asyncio.Future "asyncio.Future")의 비동기 호출 그래프를 포착합니다.

  이 함수는 선택적 *future* 인자를 받습니다. 전달하지 않으면, 현재 실행 중인 태스크가 사용됩니다. 현재 태스크가 없으면, 함수는 `None`을 반환합니다.

  이 함수를 *현재 태스크*에 대해 호출하면, 선택적 키워드 전용 *depth* 인자를 사용하여 스택의 맨 위에서 지정된 수의 프레임을 건너뛸 수 있습니다.

  `FutureCallGraph` 데이터 클래스 객체를 반환합니다:

  - `FutureCallGraph(future, call_stack, awaited_by)`

    > 여기서 *future*는 [`Future`](asyncio-future.md#asyncio.Future "asyncio.Future")나 [`Task`](asyncio-task.md#asyncio.Task "asyncio.Task")(또는 이들의 서브 클래스)에 대한 참조입니다.
    >
    > `call_stack`은 `FrameCallGraphEntry` 객체의 튜플입니다.
    >
    > `awaited_by`는 `FutureCallGraph` 객체의 튜플입니다.
  - `FrameCallGraphEntry(frame)`

    > 여기서 *frame*은 호출 스택에 있는 일반 파이썬 함수의 프레임 객체입니다.

## 저수준 유틸리티 함수

비동기 호출 그래프를 인트로스펙트하려면 asyncio는 [`shield()`](asyncio-task.md#asyncio.shield "asyncio.shield")나 [`TaskGroup`](asyncio-task.md#asyncio.TaskGroup "asyncio.TaskGroup")과 같은 제어 흐름 구조의 협력이 필요합니다. [`Future.add_done_callback()`](asyncio-future.md#asyncio.Future.add_done_callback "asyncio.Future.add_done_callback")과 같은 저수준 API를 사용하는 중간 [`Future`](asyncio-future.md#asyncio.Future "asyncio.Future") 객체가 관여할 때는 언제나, 그러한 중간 퓨처 객체가 자신이 감싸거나 제어하는 태스크와 정확히 어떻게 연결되는지 asyncio에 알리기 위해 다음 두 함수를 사용해야 합니다.

**asyncio.future_add_to_awaited_by(*future*, *waiter*, */*)**
  *waiter*가 *future*를 기다리고 있다고 기록합니다.

  *future*와 *waiter*는 모두 [`Future`](asyncio-future.md#asyncio.Future "asyncio.Future")나 [`Task`](asyncio-task.md#asyncio.Task "asyncio.Task") 또는 이들의 서브 클래스의 인스턴스여야 합니다. 그렇지 않으면 호출이 아무런 효과가 없습니다.

  `future_add_to_awaited_by()` 호출 다음에는 결국 같은 인자로 [`future_discard_from_awaited_by()`](#asyncio.future_discard_from_awaited_by "asyncio.future_discard_from_awaited_by") 함수를 호출해야 합니다.

**asyncio.future_discard_from_awaited_by(*future*, *waiter*, */*)**
  *waiter*가 더는 *future*를 기다리지 않는다고 기록합니다.

  *future*와 *waiter*는 모두 [`Future`](asyncio-future.md#asyncio.Future "asyncio.Future")나 [`Task`](asyncio-task.md#asyncio.Task "asyncio.Task") 또는 이들의 서브 클래스의 인스턴스여야 합니다. 그렇지 않으면 호출이 아무런 효과가 없습니다.
