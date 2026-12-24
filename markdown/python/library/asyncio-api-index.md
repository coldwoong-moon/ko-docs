<!-- 원문: https://docs.python.org/3.15/library/asyncio-api-index.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# 고수준 API 색인

이 페이지에는 모든 고수준의 async/await 활성화된 asyncio API가 나열됩니다.

## 태스크

asyncio 프로그램을 실행하고, 태스크를 만들고, 시간제한 있게 여러 가지를 기다리는 유틸리티.

|  |  |
| --- | --- |
| [`run()`](asyncio-runner.md#asyncio.run "asyncio.run") | 이벤트 루프를 만들고, 코루틴을 실행하고, 루프를 닫습니다. |
| [`Runner`](asyncio-runner.md#asyncio.Runner "asyncio.Runner") | 여러 비동기 함수 호출을 단순화하는 컨텍스트 관리자. |
| [`Task`](asyncio-task.md#asyncio.Task "asyncio.Task") | Task 객체. |
| [`TaskGroup`](asyncio-task.md#asyncio.TaskGroup "asyncio.TaskGroup") | 태스크 그룹을 담는 컨텍스트 관리자. 그룹의 모든 태스크가 완료될 때까지 기다리는 편리하고 신뢰할 수 있는 방법을 제공합니다. |
| [`create_task()`](asyncio-task.md#asyncio.create_task "asyncio.create_task") | asyncio Task를 시작한 후 반환합니다. |
| [`current_task()`](asyncio-task.md#asyncio.current_task "asyncio.current_task") | 현재 Task를 돌려줍니다. |
| [`all_tasks()`](asyncio-task.md#asyncio.all_tasks "asyncio.all_tasks") | 이벤트 루프의 아직 종료하지 않은 모든 태스크를 반환합니다. |
| `await` [`sleep()`](asyncio-task.md#asyncio.sleep "asyncio.sleep") | 몇 초 동안 잠잡니다. |
| `await` [`gather()`](asyncio-task.md#asyncio.gather "asyncio.gather") | 여러 가지를 동시에 예약하고 기다립니다. |
| `await` [`wait_for()`](asyncio-task.md#asyncio.wait_for "asyncio.wait_for") | 시간제한 있게 실행합니다. |
| `await` [`shield()`](asyncio-task.md#asyncio.shield "asyncio.shield") | 취소로부터 보호합니다. |
| `await` [`wait()`](asyncio-task.md#asyncio.wait "asyncio.wait") | 완료를 감시합니다. |
| [`timeout()`](asyncio-task.md#asyncio.timeout "asyncio.timeout") | 시간제한을 두고 실행합니다. `wait_for`가 적합하지 않은 경우에 유용합니다. |
| [`to_thread()`](asyncio-task.md#asyncio.to_thread "asyncio.to_thread") | 별도의 OS 스레드에서 함수를 비동기적으로 실행합니다. |
| [`run_coroutine_threadsafe()`](asyncio-task.md#asyncio.run_coroutine_threadsafe "asyncio.run_coroutine_threadsafe") | 다른 OS 스레드에서 코루틴을 예약합니다. |
| `for in` [`as_completed()`](asyncio-task.md#asyncio.as_completed "asyncio.as_completed") | `for` 루프로 완료를 감시합니다. |

예제

- [여러 가지를 병렬로 실행하기 위해 asyncio.gather() 사용하기](asyncio-task.md#asyncio-example-gather).
- [시간제한을 주기 위해 asyncio.wait_for() 사용하기](asyncio-task.md#asyncio-example-waitfor).
- [취소](asyncio-task.md#asyncio-example-task-cancel).
- [asyncio.sleep() 사용하기](asyncio-task.md#asyncio-example-sleep).
- 주 [태스크 설명서 페이지](asyncio-task.md#coroutine)를 참조하십시오.

## 큐

큐는 여러 asyncio 태스크 간에 작업을 분산하고, 연결 풀과 pub/sub 패턴을 구현하는 데 사용해야 합니다.

|  |  |
| --- | --- |
| [`Queue`](asyncio-queue.md#asyncio.Queue "asyncio.Queue") | FIFO 큐. |
| [`PriorityQueue`](asyncio-queue.md#asyncio.PriorityQueue "asyncio.PriorityQueue") | 우선순위 큐. |
| [`LifoQueue`](asyncio-queue.md#asyncio.LifoQueue "asyncio.LifoQueue") | LIFO 큐. |

예제

- [여러 태스크로 작업부하를 분산하는데 asyncio.Queue 사용하기](asyncio-queue.md#asyncio-example-queue-dist).
- [큐 설명서 페이지](asyncio-queue.md#asyncio-queues)도 참조하십시오.

## 서브 프로세스

서브 프로세스를 생성하고 셸 명령을 실행하는 유틸리티.

|  |  |
| --- | --- |
| `await` [`create_subprocess_exec()`](asyncio-subprocess.md#asyncio.create_subprocess_exec "asyncio.create_subprocess_exec") | 서브 프로세스를 만듭니다. |
| `await` [`create_subprocess_shell()`](asyncio-subprocess.md#asyncio.create_subprocess_shell "asyncio.create_subprocess_shell") | 셸 명령을 실행합니다. |

예제

- [셸 명령 실행하기](asyncio-subprocess.md#asyncio-example-subprocess-shell).
- [서브 프로세스 API](asyncio-subprocess.md#asyncio-subprocess) 설명서도 참조하십시오.

## 스트림

네트워크 IO로 작업하는 고수준 API

|  |  |
| --- | --- |
| `await` [`open_connection()`](asyncio-stream.md#asyncio.open_connection "asyncio.open_connection") | TCP 연결을 만듭니다. |
| `await` [`open_unix_connection()`](asyncio-stream.md#asyncio.open_unix_connection "asyncio.open_unix_connection") | 유닉스 소켓 연결을 만듭니다. |
| `await` [`start_server()`](asyncio-stream.md#asyncio.start_server "asyncio.start_server") | TCP 서버를 시작합니다. |
| `await` [`start_unix_server()`](asyncio-stream.md#asyncio.start_unix_server "asyncio.start_unix_server") | 유닉스 소켓 서버를 시작합니다. |
| [`StreamReader`](asyncio-stream.md#asyncio.StreamReader "asyncio.StreamReader") | 네트워크 데이터를 수신하는 고수준 async/await 객체. |
| [`StreamWriter`](asyncio-stream.md#asyncio.StreamWriter "asyncio.StreamWriter") | 네트워크 데이터를 보내는 고수준 async/await 객체. |

예제

- [예제 TCP 클라이언트](asyncio-stream.md#asyncio-example-stream).
- [스트림 API](asyncio-stream.md#asyncio-streams) 설명서도 참조하십시오.

## 동기화

태스크에 쓸 수 있는 threading과 유사한 동기화 프리미티브.

|  |  |
| --- | --- |
| [`Lock`](asyncio-sync.md#asyncio.Lock "asyncio.Lock") | 뮤텍스 록. |
| [`Event`](asyncio-sync.md#asyncio.Event "asyncio.Event") | 이벤트 객체. |
| [`Condition`](asyncio-sync.md#asyncio.Condition "asyncio.Condition") | 조건 객체. |
| [`Semaphore`](asyncio-sync.md#asyncio.Semaphore "asyncio.Semaphore") | 세마포어. |
| [`BoundedSemaphore`](asyncio-sync.md#asyncio.BoundedSemaphore "asyncio.BoundedSemaphore") | 제한된 세마포어. |
| [`Barrier`](asyncio-sync.md#asyncio.Barrier "asyncio.Barrier") | 장벽 객체. |

예제

- [asyncio.Event 사용하기](asyncio-sync.md#asyncio-example-sync-event).
- [asyncio.Barrier 사용하기](asyncio-sync.md#asyncio-example-barrier).
- asyncio [동기화 프리미티브](asyncio-sync.md#asyncio-sync)의 설명서도 참조하십시오.

## 예외

|  |  |
| --- | --- |
| [`asyncio.CancelledError`](asyncio-exceptions.md#asyncio.CancelledError "asyncio.CancelledError") | Task가 취소될 때 발생합니다. [`Task.cancel()`](asyncio-task.md#asyncio.Task.cancel "asyncio.Task.cancel")도 참조하십시오. |
| [`asyncio.BrokenBarrierError`](asyncio-sync.md#asyncio.BrokenBarrierError "asyncio.BrokenBarrierError") | Barrier 가 깨질 때 발생합니다. [`Barrier.wait()`](asyncio-sync.md#asyncio.Barrier.wait "asyncio.Barrier.wait")도 참조하십시오. |

예제

- [취소 요청 시에 코드를 실행하기 위해 CancelledError 처리하기](asyncio-task.md#asyncio-example-task-cancel).
- [asyncio 전용 예외](asyncio-exceptions.md#asyncio-exceptions)의 전체 목록도 참조하십시오.
