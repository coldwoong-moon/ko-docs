<!-- 원문: https://docs.python.org/3.15/library/asyncio-extending.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# 확장하기

[`asyncio`](asyncio.md#module-asyncio "asyncio: Asynchronous I/O.")를 확장하는 주된 방향은 사용자 정의 *이벤트 루프* 클래스를 작성하는 것입니다. asyncio에는 이 작업을 단순화하는 데 사용할 수 있는 도우미가 있습니다.

참고

제삼자는 기존 asyncio 코드를 주의해서 재사용해야 합니다. 새로운 파이썬 버전은 API의 *내부* 부분에서 과거 호환성을 자유롭게 깨뜨릴 수 있습니다.

## 사용자 정의 이벤트 루프 작성하기

[`asyncio.AbstractEventLoop`](asyncio-eventloop.md#asyncio.AbstractEventLoop "asyncio.AbstractEventLoop")는 매우 많은 메서드를 선언합니다. 전체 목록은 [이벤트 루프 메서드](asyncio-eventloop.md#asyncio-event-loop-methods)를 참조하세요. 이들을 모두 처음부터 구현하는 것은 지루한 작업입니다.

루프는 [`asyncio.BaseEventLoop`](asyncio-eventloop.md#asyncio.BaseEventLoop "asyncio.BaseEventLoop")를 상속하여 많은 공통 메서드의 구현을 거저 얻을 수 있습니다.

그 대신, 상속하는 클래스는 [`asyncio.BaseEventLoop`](asyncio-eventloop.md#asyncio.BaseEventLoop "asyncio.BaseEventLoop")에 선언되었지만 구현되지 않은 여러 *비공개* 메서드를 구현해야 합니다.

예를 들어, `loop.create_connection()`은 인자를 확인하고, DNS 주소를 해석한 다음, 상속된 클래스가 구현해야 하는 `loop._make_socket_transport()`를 호출합니다. `_make_socket_transport()` 메서드는 문서화되어 있지 않으며 *내부* API로 간주됩니다.

## Future와 Task의 비공개 생성자

[`asyncio.Future`](asyncio-future.md#asyncio.Future "asyncio.Future")와 [`asyncio.Task`](asyncio-task.md#asyncio.Task "asyncio.Task")는 절대로 직접 만들지 말아야 합니다. 대신 해당하는 [`loop.create_future()`](asyncio-eventloop.md#asyncio.loop.create_future "asyncio.loop.create_future")와 [`loop.create_task()`](asyncio-eventloop.md#asyncio.loop.create_task "asyncio.loop.create_task"), 또는 [`asyncio.create_task()`](asyncio-task.md#asyncio.create_task "asyncio.create_task") 팩토리를 사용하세요.

하지만, 제삼자 *이벤트 루프*는 복잡하고 고도로 최적화된 코드를 거저 얻기 위해 내장 퓨처와 태스크 구현을 *재사용*할 수 있습니다.

이를 위해 다음의 *비공개* 생성자를 나열합니다:

**Future.__init__(*, *loop=None*)**
  내장 퓨처 인스턴스를 만듭니다.

  *loop*는 선택적 이벤트 루프 인스턴스입니다.

**Task.__init__(*coro*, *, *loop=None*, *name=None*, *context=None*)**
  내장 태스크 인스턴스를 만듭니다.

  *loop*는 선택적 이벤트 루프 인스턴스입니다. 나머지 인자는 [`loop.create_task()`](asyncio-eventloop.md#asyncio.loop.create_task "asyncio.loop.create_task") 설명에 기술되어 있습니다.

  버전 3.11에서 변경: *context* 인자가 추가되었습니다.

## 태스크 수명 지원

제삼자 태스크 구현은 태스크가 [`asyncio.all_tasks()`](asyncio-task.md#asyncio.all_tasks "asyncio.all_tasks")와 [`asyncio.current_task()`](asyncio-task.md#asyncio.current_task "asyncio.current_task")에 보이도록 하려면 다음 함수를 호출해야 합니다:

**asyncio._register_task(*task*)**
  새 *task*를 *asyncio*가 관리하는 것으로 등록합니다.

  태스크 생성자에서 이 함수를 호출하세요.

**asyncio._unregister_task(*task*)**
  *asyncio* 내부 구조에서 *task*의 등록을 해제합니다.

  이 함수는 태스크가 막 완료되려고 할 때 호출해야 합니다.

**asyncio._enter_task(*loop*, *task*)**
  현재 태스크를 *task* 인자로 전환합니다.

  내장된 *coroutine*의 일부를 실행([`coroutine.send()`](../reference/datamodel.md#coroutine.send "coroutine.send") 또는 [`coroutine.throw()`](../reference/datamodel.md#coroutine.throw "coroutine.throw"))하기 직전에 이 함수를 호출하세요.

**asyncio._leave_task(*loop*, *task*)**
  현재 태스크를 *task*에서 `None`으로 되돌립니다.

  [`coroutine.send()`](../reference/datamodel.md#coroutine.send "coroutine.send") 또는 [`coroutine.throw()`](../reference/datamodel.md#coroutine.throw "coroutine.throw") 실행 직후에 이 함수를 호출하세요.
