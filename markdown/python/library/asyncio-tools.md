<!-- 원문: https://docs.python.org/3.15/library/asyncio-tools.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# 명령 줄 인트로스펙션 도구

**소스 코드:** [Lib/asyncio/tools.py](https://github.com/python/cpython/tree/3.15/Lib/asyncio/tools.py)

---

`asyncio` 모듈은 `python -m asyncio`를 통해 스크립트로 호출하여, 실행 중인 다른 파이썬 프로세스를 수정하거나 재시작하지 않고 태스크 그래프를 검사할 수 있습니다. `asyncio.tools` 서브 모듈이 이 인터페이스를 구현합니다.

다음 명령은 `PID`로 식별되는 프로세스를 검사합니다:

```shell-session
$ python -m asyncio pstree [--retries N] PID
$ python -m asyncio ps [--retries N] PID
```

이 명령들은 대상 프로세스에서 어떤 코드도 실행하지 않고 프로세스 상태를 읽습니다. 지원되는 플랫폼에서만 사용할 수 있으며, 다른 프로세스를 검사할 권한이 필요할 수 있습니다. 자세한 내용은 [권한 요구 사항](../howto/remote_debugging.md#permission-requirements)을 참조하세요.

더 보기

**[호출 그래프 인트로스펙션](asyncio-graph.md#asyncio-graph)**
  현재 프로세스에 있는 태스크나 퓨처의 비동기 호출 그래프를 검사하기 위한 프로그래밍 방식 API.

아래 명령 예제는 검사에 적합한 태스크 계층을 만들고 자신의 프로세스 ID를 인쇄하는 다음 프로그램을 사용합니다:

example.py

```python
import asyncio
import os

async def play(track):
    await asyncio.sleep(3600)
    print(f"🎵 Finished: {track}")

async def album(name, tracks):
    async with asyncio.TaskGroup() as tg:
        for track in tracks:
            tg.create_task(play(track), name=track)

async def main():
    print(f"PID: {os.getpid()}")
    async with asyncio.TaskGroup() as tg:
        tg.create_task(
            album("Sundowning", ["TNDNBTG", "Levitate"]),
            name="Sundowning",
        )
        tg.create_task(
            album("TMBTE", ["DYWTYLM", "Aqua Regia"]),
            name="TMBTE",
        )

asyncio.run(main())
```

한 터미널에서 프로그램을 실행하고 실행 상태로 두세요:

```shell-session
$ python example.py
PID: 12345
```

그런 다음 다른 터미널에서 인쇄된 프로세스 ID를 명령에 전달하세요. 스레드 ID, 태스크 ID, 파일 경로 및 줄 번호는 실행과 소스 레이아웃에 따라 달라집니다.

버전 3.14에 추가.

## 명령 줄 옵션

**pstree PID**
  태스크와 코루틴의 관계를 트리로 표시합니다. 각 태스크는 전체 코루틴 스택과 함께 표시되며, 자신을 기다리는 태스크가 있으면 그 아래에 중첩됩니다. 이 하위 명령은 태스크 계층의 어느 가지가 블록되었는지, 그리고 코루틴 스택의 어디에서 실행이 일시 중지되었는지 빠르게 식별하는 데 유용합니다:

  ```shell-session
  $ python -m asyncio pstree 12345
  └── (T) Task-1
      └──  main example.py:12
          └──  TaskGroup.__aexit__ Lib/asyncio/taskgroups.py:75
              └──  TaskGroup._aexit Lib/asyncio/taskgroups.py:124
                  ├── (T) Sundowning
                  │   └──  album example.py:7
                  │       └──  TaskGroup.__aexit__ Lib/asyncio/taskgroups.py:75
                  │           └──  TaskGroup._aexit Lib/asyncio/taskgroups.py:124
                  │               ├── (T) TNDNBTG
                  │               │   └──  play example.py:4
                  │               │       └──  sleep Lib/asyncio/tasks.py:702
                  │               └── (T) Levitate
                  │                   └──  play example.py:4
                  │                       └──  sleep Lib/asyncio/tasks.py:702
                  └── (T) TMBTE
                      └──  album example.py:7
                          └──  TaskGroup.__aexit__ Lib/asyncio/taskgroups.py:75
                              └──  TaskGroup._aexit Lib/asyncio/taskgroups.py:124
                                  ├── (T) DYWTYLM
                                  │   └──  play example.py:4
                                  │       └──  sleep Lib/asyncio/tasks.py:702
                                  └── (T) Aqua Regia
                                      └──  play example.py:4
                                          └──  sleep Lib/asyncio/tasks.py:702
  ```

  await 그래프에 순환이 포함되어 있으면, `pstree`는 트리를 인쇄하는 대신 에러를 보고합니다. await 그래프의 순환은 드물며 일반적으로 프로그래밍 에러를 나타냅니다:

  ```shell-session
  $ python -m asyncio pstree 12345
  ERROR: await-graph contains cycles - cannot print a tree!

  cycle: Task-2 → Task-3 → Task-2
  ```

**ps PID**
  프로세스 *PID*의 모든 계류 중인 태스크를 평면 표로 표시합니다. 각 행은 이벤트 루프 스레드 ID, 태스크 ID와 이름, 코루틴 스택, 그리고 (있다면) 기다리는 태스크의 스택, 이름 및 ID를 표시합니다.

  이 하위 명령은 await 그래프에 순환이 포함되어 있는지와 관계없이 모든 태스크를 인쇄합니다:

  ```shell-session
  $ python -m asyncio ps 12345
  tid        task id              task name            coroutine stack                                    awaiter chain                                      awaiter name    awaiter id
  ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
  18445801   0x10a456060          Task-1               TaskGroup._aexit -> TaskGroup.__aexit__ -> main                                                                       0x0
  18445801   0x10a439f60          Sundowning           TaskGroup._aexit -> TaskGroup.__aexit__ -> album   TaskGroup._aexit -> TaskGroup.__aexit__ -> main    Task-1          0x10a456060
  18445801   0x10a439d70          TMBTE                TaskGroup._aexit -> TaskGroup.__aexit__ -> album   TaskGroup._aexit -> TaskGroup.__aexit__ -> main    Task-1          0x10a456060
  18445801   0x10a2a3a80          TNDNBTG              sleep -> play                                      TaskGroup._aexit -> TaskGroup.__aexit__ -> album   Sundowning      0x10a439f60
  18445801   0x10a2a38a0          Levitate             sleep -> play                                      TaskGroup._aexit -> TaskGroup.__aexit__ -> album   Sundowning      0x10a439f60
  18445801   0x10a2d7150          DYWTYLM              sleep -> play                                      TaskGroup._aexit -> TaskGroup.__aexit__ -> album   TMBTE           0x10a439d70
  18445801   0x10a6bdaa0          Aqua Regia           sleep -> play                                      TaskGroup._aexit -> TaskGroup.__aexit__ -> album   TMBTE           0x10a439d70
  ```

**--retries N**
  대상 프로세스를 검사하는 데 실패하면 최대 *N*번 재시도합니다. 상태를 읽는 동안 대상 프로세스가 변경되는 경우에 도움이 될 수 있습니다.

  버전 3.15에 추가.
