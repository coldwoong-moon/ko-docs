<!-- 원문: https://anyio.readthedocs.io/en/stable/versionhistory.html | AnyIO 4.16.0 | 라이선스: MIT | 번역 상태: 완료 -->

# 버전 이력

이 라이브러리는 [유의적 버전 2.0](http://semver.org/)을 따릅니다.

**4.16.0**

*새 기능*

- 취소 시 선택적으로 포기(abandonment)할 수 있도록 이벤트 루프를 비동기적으로 호출하는 `BlockingPortal.call_async()`를 추가했습니다([#1342](https://github.com/agronholm/anyio/issues/1342); @davidbrochart의 PR)
- `connect_unix()`와 `create_unix_listener()`에 SOCK_SEQPACKET 지원을 추가했습니다([#1349](https://github.com/agronholm/anyio/issues/1349); @theunkn0wn1의 PR)

*기타 변경 사항*

- asyncio 백엔드의 UDP 소켓에서 데이터그램이 운영 체제에 전달될 때까지 `send()`가 대기하도록 변경했습니다([#1294](https://github.com/agronholm/anyio/issues/1294); @graingert의 PR)

*버그 수정*

- uvloop(Windows에서는 winloop)이 설치되어 있지 않을 때 `use_uvloop=True`가 표준 이벤트 루프로 폴백한다고 암시하던 문서를 수정하고, 의존성이 없을 때 해당 pytest 백엔드 변형을 건너뛰는 방법을 보였습니다([#645](https://github.com/agronholm/anyio/issues/645); @GruffElixir의 PR)
- `asyncio.current_task()`가 정당하게 `None`인 경우인, `loop.call_soon_threadsafe()`로 예약된 콜백에서(예: `from_thread.run_sync()` 내부에서) 호출할 때 asyncio 백엔드의 `get_current_task()`가 명확한 오류 대신 이해하기 어려운 `TypeError: cannot create weak reference to 'NoneType' object`를 발생시키던 문제를 수정했습니다([#773](https://github.com/agronholm/anyio/issues/773); @AmirF194의 PR)
- 스코프 자체의 취소(예: `move_on_after()` 기한 만료)와 같은 이벤트 루프 반복에서 전달된 네이티브 `Task.cancel()`을 asyncio 백엔드의 `CancelScope`가 삼켜, `CancelledError`를 발생시키지 않는 보류 중인 취소 요청이 호스트 태스크에 남던 문제를 수정했습니다([#1214](https://github.com/agronholm/anyio/issues/1214))
- 데이터그램 전송이 아직 진행 중이면 UDP 소켓 닫기가 멈추던 문제를 수정했습니다([#1237](https://github.com/agronholm/anyio/issues/1237); @graingert의 PR)
- asyncio 소켓 스트림에서 동시에 호출된 `aclose_forcefully()`가 기반 소켓이 닫히기 전에 반환되던 문제를 수정했습니다([#1273](https://github.com/agronholm/anyio/issues/1273); @graingert의 PR)
- 소켓의 `aclose()`가 체크포인트를 수행하지 않아 취소된 스코프 안에서 호출될 때 취소 예외를 발생시키지 못하던 문제를 수정했습니다(asyncio에서는 UNIX 소켓 스트림과 UNIX 데이터그램 소켓, Trio에서는 모든 소켓이 영향을 받음)([#1288](https://github.com/agronholm/anyio/issues/1288); @graingert의 PR)
- asyncio TCP 소켓 리스너의 `aclose()`가 체크포인트를 수행하지 않고, 다른 태스크가 `accept()`에서 대기하는 동안 취소되면 수신 대기 소켓을 누출하던 문제를 수정했습니다([#1289](https://github.com/agronholm/anyio/issues/1289); @graingert의 PR)
- asyncio UNIX 소켓 리스너가 다른 태스크에 의해 닫혔을 때 `accept()`가 영원히 멈추고 수신 대기 소켓이 이벤트 루프에 등록된 채로 남던 문제를 수정했습니다([#1289](https://github.com/agronholm/anyio/issues/1289); @graingert의 PR)
- asyncio TCP 및 UDP 소켓의 `send()`가 운영 체제가 데이터를 받아들이기를 기다리는 동안 소켓이 다른 태스크에 의해 닫히면(또는 TCP의 경우 연결이 끊기면), 데이터가 버려졌는데도 `send()`가 정상적으로 반환되던 문제를 수정했습니다([#1289](https://github.com/agronholm/anyio/issues/1289); @graingert의 PR)
- 이전 `send()`가 취소된 후 asyncio 백엔드의 `SocketStream.send()`가 일시 정지된 트랜스포트에 데이터를 넘기던 문제를 수정했습니다([#1299](https://github.com/agronholm/anyio/issues/1299); @graingert의 PR)
- `sleep()`이 음수 지연(`-inf` 포함)을 백엔드마다 일관되지 않게 처리하던 문제(asyncio는 즉시 반환하고 Trio는 `ValueError`를 발생시킴)를, 모든 백엔드에서 `ValueError`를 발생시키도록 수정했습니다([#1306](https://github.com/agronholm/anyio/issues/1306); @BetterAndBetterII의 PR)
- 임시 포트가 요청되고 IPv6가 활성화되어 있으며, 듀얼 스택 경로를 사용할 수 없거나 특정 로컬 호스트 이름이 지정된 경우 `create_tcp_listener()`가 `Could not create 2 listeners with a consistent port`와 같은 메시지와 함께 가끔 실패하던 문제를 수정했습니다([#1313](https://github.com/agronholm/anyio/issues/1313))
- `AsyncFile`이 닫히는 동안 취소로부터 보호(shield)되지 않던 문제를 수정했습니다([#1314](https://github.com/agronholm/anyio/issues/1314))
- 호스트 태스크가 이미 취소된 경우 `TemporaryDirectory.cleanup()`이 취소에 너무 일찍 반응하여 실제 정리 작업을 건너뛰던 문제를 수정했습니다([#1316](https://github.com/agronholm/anyio/issues/1316); @Yasser-Ameur의 PR)
- Trio는 `ValueError`를 발생시키는 반면 asyncio에서는 NaN 기한이 허용되어 타임아웃이 조용히 비활성화되던 문제(`fail_after(math.nan)`이 `TimeoutError`를 발생시키지 않고 반환됨)를 수정했습니다. `CancelScope`는 이제 두 백엔드 모두에서 이를 거부합니다([#1317](https://github.com/agronholm/anyio/issues/1317); @dylanpulver의 PR)
- 컨텍스트 관리자를 빠져나가는 동안 취소되면 `FileReadStream`과 `FileWriteStream`이 플러시되지 않은 쓰기를 포함하여 파일을 열린 채로 남기던 문제를 수정했습니다([#1318](https://github.com/agronholm/anyio/issues/1318); @Kuang-xianxin의 PR)
- 기반 락을 조건(condition)을 통하지 않고 직접 획득했을 때 `Condition.notify()`와 `Condition.notify_all()`이 실패하던 문제를 수정했습니다([#1319](https://github.com/agronholm/anyio/issues/1319); @GruffElixir의 PR)
- PyOxidizer처럼 `__file__`을 제공하지 않는 로더로 AnyIO를 임포트하면 즉시 임포트로 폴백하는 대신 `TypeError`가 발생하던 문제를 수정했습니다([#1322](https://github.com/agronholm/anyio/issues/1322); @skulitom의 PR)
- 텍스트 수신 스트림이 파일 끝에서 설정된 디코딩 오류 핸들러를 적용하는 대신 불완전한 문자를 조용히 버리던 문제를 수정했습니다([#1339](https://github.com/agronholm/anyio/issues/1339); @Aurelucien의 PR)
- 실행 중인 이벤트 루프 밖에서 인스턴스화되면 `Semaphore(fast_acquire=True)`가 빠른 획득 동작을 잃던 문제를 수정했습니다([#1348](https://github.com/agronholm/anyio/issues/1348); @feiiiiii5의 PR)
- 블로킹 포털을 시작하려는 첫 번째 시도가 실패하면 `BlockingPortalProvider`가 이후 사용할 때마다 `AttributeError`로 영구적으로 실패하던 문제를 수정했습니다([#1350](https://github.com/agronholm/anyio/issues/1350); @Yasser-Ameur의 PR)
- `local_host`를 생략하면 `create_udp_socket()`이 `local_port` 인수를 조용히 무시하여, 요청된 포트 대신 임의의 임시 포트에 소켓이 바인딩되던 문제를 수정했습니다([#1351](https://github.com/agronholm/anyio/issues/1351); @januththedev의 PR)
- `to_thread.run_sync()` 호출이 워커의 큐에 들어간 후 워커 스레드가 이를 가져가기 전에 취소되면, asyncio 백엔드의 워커 스레드가 유휴 풀로 돌아가지 않던(따라서 재사용되거나 정리되지 않던) 문제를 수정했습니다([#1352](https://github.com/agronholm/anyio/issues/1352); @Zac-HD의 PR)
- pytest 플러그인이 Hypothesis 비동기 테스트를 각 백엔드가 아니라 첫 번째 매개변수화된 백엔드에서만 실행하던 문제를 수정했습니다([#1353](https://github.com/agronholm/anyio/issues/1353); @DYNOSuprovo의 PR)
- 기존 `TypedAttributeSet` 서브클래스를 다시 서브클래싱하고 이 서브클래스에 타입 어노테이션이 포함된 경우 발생하던 `TypeError`를 수정했습니다([#1358](https://github.com/agronholm/anyio/issues/1358); @pasmud의 PR)
- 락이 실행 중인 이벤트 루프 밖에서 생성된 경우 `Lock.locked()`(및 `Condition.locked()`)가 `NoEventLoopError`를 발생시키던 문제를 수정했습니다([#1362](https://github.com/agronholm/anyio/issues/1362); @00200200의 PR)
- 연결 시도 태스크 그룹이 종료되기 전에 바깥쪽 취소 스코프가 취소되면 `connect_tcp()`가 연결된 소켓을 누출하던 문제를 수정했습니다([#1364](https://github.com/agronholm/anyio/issues/1364); @charan-rathore의 PR)
- `local_host`가 지정되지 않으면 `create_connected_udp_socket()`이 `local_port`를 조용히 무시하던 문제를 수정했습니다. 로컬 주소가 설정되지 않은 채로 남아, OS가 요청된 포트 대신 임시 포트를 선택했습니다([#1365](https://github.com/agronholm/anyio/issues/1365); @feiiiiii5의 PR)
- `BlockingPortalProvider`가 `with` 블록에서 발생한 예외를 자신이 감싸는 `start_blocking_portal()` 컨텍스트 관리자로 전달하지 않던 문제를 수정했습니다([#1366](https://github.com/agronholm/anyio/issues/1366); @feiiiiii5의 PR)
- `stop <= start`일 때 `anyio.itertools.islice()`가 처음 `start`개의 항목을 소비하지 않던 문제를 수정했습니다([#1372](https://github.com/agronholm/anyio/issues/1372); @Rodrigo-Palma의 PR)
- 명시적으로 닫은 후 `BufferedByteReceiveStream.receive_exactly()`와 `receive_until()`이 `ClosedResourceError`를 발생시키는 대신 버퍼링된 데이터를 반환하던 문제를 수정했습니다([#1378](https://github.com/agronholm/anyio/issues/1378); @kokotatan의 PR)
- 취소된 `send()`가 이미 암호화된 레코드를 잃어버린 후, TLS 스트림이 상대방이 더 이상 복호화할 수 없는 레코드를 보내던 문제를 수정했습니다. 이제 스트림을 계속 사용하면 대신 `BrokenResourceError`가 발생합니다([#1385](https://github.com/agronholm/anyio/issues/1385); @Kayvan-Zahiri의 PR)
- 메모리 객체 스트림의 `close()`가 같은 스트림의 `send()` 또는 `receive()`에서 블록된 태스크를 깨우지 않던 문제를 수정했습니다([#1391](https://github.com/agronholm/anyio/issues/1391))
- `repeat=0`일 때 `anyio.itertools.product()`가 사용하지 않는 입력 이터러블을 획득하고 소비하던 문제를 수정했습니다([#1394](https://github.com/agronholm/anyio/issues/1394); @sricharanreddycheruku의 PR)
- `max_size`가 0(기본값)일 때 `SpooledTemporaryFile`이 쓰기 시 디스크로 롤오버되던 문제를 수정했습니다([#1397](https://github.com/agronholm/anyio/issues/1397); @fhgffy의 PR)
- 초기화가 실패하거나 취소되었을 때 Trio UDP 소켓이 열린 채로 남던 문제를 수정했습니다([#1400](https://github.com/agronholm/anyio/issues/1400); @adenzhou1350의 PR)
- SpooledTemporaryFile.rollover()가 현재 파일 위치를 파일의 끝으로 옮기던 문제를 수정했습니다([#1401](https://github.com/agronholm/anyio/issues/1401); @fhgffy의 PR)
- 임시 디렉터리를 생성하는 동안 취소되면 컨텍스트 관리자가 유지되는 동안 디렉터리가 남아 있던 문제를 수정했습니다([#1403](https://github.com/agronholm/anyio/issues/1403); @adenzhou1350의 PR)
- `SpooledTemporaryFile.rollover()` 중에 취소되면 버퍼링된 내용이 손실되던 문제를 수정했습니다([#1404](https://github.com/agronholm/anyio/issues/1404); @adenzhou1350의 PR)
- BOM을 출력하는 인코딩(`utf-16`, `utf-32`, `utf-8-sig`)에서 `TextSendStream.send()`가 항목마다 바이트 순서 표시를 다시 내보내, 상대방이 첫 번째 이후의 모든 메시지 앞에서 불필요한 `\ufeff`를 디코딩하게 되던 문제를 수정했습니다([#1405](https://github.com/agronholm/anyio/issues/1405); @feiiiiii5의 PR)
- 감싸인 객체 스트림이 빈 메시지를 받았을 때, 버퍼링된 바이트 스트림이 데이터를 기다리거나 `EndOfStream`을 발생시키는 대신 빈 바이트를 반환하던 문제를 수정했습니다([#1409](https://github.com/agronholm/anyio/issues/1409); @00200200의 PR)
- `BlockingPortal`이 반환한 퓨처가 콜러블이 완료되는 바로 그 순간에 취소되면 `InvalidStateError`로 크래시되던 문제를 수정했습니다([#1410](https://github.com/agronholm/anyio/issues/1410); @adenzhou1350의 PR)
- 소켓에 일부만 쓰인 경우 `UNIXSocketStream.send_fds()`가 메시지를 조용히 잘라 내던 문제를 수정했습니다([#1422](https://github.com/agronholm/anyio/issues/1422); @AryanRG의 PR)
- asyncio 백엔드에서 취소된 TCP 수신이 트랜스포트 읽기를 활성화된 채로 남겨, 애플리케이션이 수신하지 않는 동안에도 들어오는 데이터가 쌓일 수 있던 문제를 수정했습니다. ([#1423](https://github.com/agronholm/anyio/issues/1423); @Master-Norna의 PR)
- 비블로킹 획득 후 실행되는 취소 보호 체크포인트 중에 획득하던 태스크가 취소되면, asyncio의 `CapacityLimiter.acquire_on_behalf_of()`가 잘못된 차용자(borrower)를 해제하던 문제를 수정했습니다

**4.15.1**

- `anyio.*` 하위 모듈을 먼저 직접 임포트하지 않았더라도 메인 패키지에서 해당 하위 모듈에 직접 접근할 수 있도록 하는 호환성 수정을 구현했습니다(#1311 <https://github.com/agronholm/anyio/issues/1311>)

**4.15.0**

- 표준 라이브러리 `pathlib.Path`와 일치하도록 `anyio.Path` 메서드에 최신 키워드 전용 인수 지원을 추가했습니다:

  - `exists()`의 `follow_symlinks`(Python 3.12 이상)
  - `is_dir()`의 `follow_symlinks`(Python 3.13 이상)
  - `is_file()`의 `follow_symlinks`(Python 3.13 이상)
  - `owner()`의 `follow_symlinks`(Python 3.13 이상)
  - `group()`의 `follow_symlinks`(Python 3.13 이상)
  - `read_text()`의 `newline`(Python 3.13 이상)

  ([#1286](https://github.com/agronholm/anyio/pull/1286), [#1293](https://github.com/agronholm/anyio/pull/1293); @jaideeppyne의 PR)
- 일반적인 패턴을 단순화하기 위해 `amap`, `gather`, `as_completed` 유틸리티 함수를 추가했습니다([#1173](https://github.com/agronholm/anyio/pull/1173); @Graeme22의 PR)
- `anyio_mode` ini 설정의 대안으로 `--anyio-mode` 명령줄 옵션을 추가하고, (`pytest_asyncio`처럼) 어느 메커니즘으로 설정하더라도 모드를 인식하도록 pytest 플러그인의 자동 모드 감지를 수정했습니다. ([#1242](https://github.com/agronholm/anyio/pull/1242); @EmmanuelNiyonshuti의 PR)
- 태스크가 다른 태스크의 값(또는 예외)을 기다릴 수 있게 해 주는, `asyncio.Future`와 비슷하게 동작하는 `anyio.Future` 동기화 프리미티브를 추가했습니다([#1146](https://github.com/agronholm/anyio/pull/1146); @Vizonex의 PR)
- 복제된 스트림으로 여러 메모리 객체 스트림 생산자와 소비자를 관리하는 방법에 대한 안내를 추가했습니다([#330](https://github.com/agronholm/anyio/issues/330); @nightcityblade의 PR)
- 기반 `ObjectSendStream`이 이를 구현하는 경우 그것에 위임하는 `StapledObjectStream.send_nowait()`를 추가했습니다([#1241](https://github.com/agronholm/anyio/pull/1241); @davidbrochart의 PR)
- `move_on_after()`와 `fail_after()`를 보완하는 `move_on_at()`과 `fail_at()` 함수를 추가했습니다
- `TaskGroup.create_task(func())`로 생성된 태스크의 기본 이름이 더 많은 상황에서 `TaskGroup.start_soon(func)` 또는 `TaskGroup.start(func)`로 생성된 유사한 태스크의 기본 태스크 이름과 일치하도록 변경했습니다. 이전에는 `TaskGroup.create_task` 태스크의 기본 이름에 모듈 이름이 포함되지 않았습니다. (`TaskGroup.start_soon` 또는 `TaskGroup.start`로 생성된 태스크의 기본 이름에는 일반적으로 모듈 이름이 포함됩니다.) ([#1234](https://github.com/agronholm/anyio/pull/1234); @gschaffner의 PR)
- `anyio`와 `anyio.abc` 모듈이 필요한 하위 모듈을 ([**PEP 810**](https://peps.python.org/pep-0810/)과 매우 비슷하게) 지연 임포트하도록 변경했습니다. 이는 모듈의 AST를 파싱하고 `if TYPE_CHECKING:` 블록에서 조회 테이블을 구축하는 방식으로 이루어집니다. 소스 코드를 사용할 수 없는 설치(예: PyInstaller)를 위해 폴백 모드를 제공합니다. ([#1169](https://github.com/agronholm/anyio/pull/1169))
- Python 3.14 프리 스레딩 빌드에서 새로 생성된 스레드가 기본적으로 현재 컨텍스트를 상속한다는 사실로 인해 AnyIO가 `start_blocking_portal()` 및 `anyio.to_thread.run_sync()`와 관련하여 잘못 동작하던 프리 스레딩 호환성 문제를 수정했습니다([#1224](https://github.com/agronholm/anyio/pull/1224); @EmmanuelNiyonshuti의 PR)
- `SpooledTemporaryFile.readinto()`와 `readinto1()`이 롤오버 전에 두 번 읽어, 두 번째 읽기가 대상 버퍼를 덮어쓰고 파일 위치가 두 번 이동하면서 데이터가 조용히 손실되던 문제를 수정했습니다([#1215](https://github.com/agronholm/anyio/pull/1215); @c-tonneslan의 PR)
- `TimeoutError`를 발생시킬 때 예외 컨텍스트를 추가할 수 있도록 `fail_after`(및 새로운 `fail_at`)에 `reason` 매개변수를 추가했습니다([#1227](https://github.com/agronholm/anyio/pull/1227); @Graeme22의 PR)
- Trio에서 `TaskGroup.start`로 시작한 태스크의 기본 `TaskHandle.name`에 태스크 이름의 일부가 누락되던 문제를 수정했습니다([#1231](https://github.com/agronholm/anyio/issues/1231); @gschaffner의 PR)
- 루트 태스크가 `RunVar`에 캐시되어 `anyio.run`이 루프와 root_task를 누출하거나 적어도 그 수집을 지연시키던 문제를 수정했습니다. ([#1203](https://github.com/agronholm/anyio/issues/1203); @tapetersen의 PR)
- 접미사가 비어 있지 않은 경로에 빈 stem을 전달하면 [`pathlib.PurePath.with_stem()`](../python/library/pathlib.md#pathlib.PurePath.with_stem "(in Python v3.15)")과 달리 `anyio.Path.with_stem()`이 `ValueError`를 발생시키는 대신 잘못된 경로(예: `Path(".txt")`)를 조용히 생성하던 문제를 수정했습니다([#1200](https://github.com/agronholm/anyio/pull/1200); @Sanjays2402의 PR)
- asyncio 백엔드에서 동시에 진행되던 수신 또는 전송 작업이 막 취소되었을 때 `UNIXSocketStream.aclose()`가 `asyncio.InvalidStateError`를 발생시키던 문제를 수정했습니다([#1267](https://github.com/agronholm/anyio/issues/1267); @alloutflo의 PR)
- pytest 플러그인이 사용 중단된 `_pytest.python.CallSpec2` 별칭을 임포트하여, `pytest>=9.2`에서 `PytestRemovedIn10Warning`을 유발하고 `filterwarnings = error`가 설정된 경우 시작 시 pytest를 크래시시키던 문제를 수정했습니다([#1271](https://github.com/agronholm/anyio/issues/1271); @matthewfeickert의 PR)
- 상태를 확인하고 워커 결과를 예약하는 사이에 이벤트 루프가 닫히면 `RuntimeError`가 발생할 수 있던 asyncio 워커 스레드 경쟁을 수정했습니다([#1265](https://github.com/agronholm/anyio/issues/1265); @hansu650의 PR)
- 리미터가 초과 구독된 상태에서 `total_tokens`를 늘리면 asyncio 백엔드의 `CapacityLimiter`가 토큰을 초과 부여하던 문제를 수정했습니다([#1223](https://github.com/agronholm/anyio/pull/1223); @zelinewang의 PR)
- 사용자 정의 태스크 생성자가 실패하면 asyncio 태스크 그룹이 대기되지 않은 코루틴을 누출하던 문제를 수정했습니다. 기본 태스크 생성은 영향을 받지 않습니다([#1274](https://github.com/agronholm/anyio/issues/1274); @dsfaccini의 PR)
- `.start()`로 생성된 태스크가 `TaskStatus.started()`를 호출하기 전에 대상 `TaskGroup`이 취소될 때 Trio와 asyncio 사이의 불일치를 수정했습니다

  - 시작된 태스크는 `started()` 호출 이후 첫 번째 체크포인트까지 `CancelledError`를 받지 않아야 합니다.
  - `started()`에 전달된 값은 `TaskHandle`에서 사용할 수 있어야 하며, 취소된 경우에도 start의 호출자에게 올바르게 다시 전달되어야 합니다.
  - CancelledError가 `TaskGroup.start()` 호출에서 호출한 태스크로 누출되지 않아야 합니다.

  ([#1197](https://github.com/agronholm/anyio/issues/1197); @tapetersen의 PR)
- 컨텍스트 관리자를 빠져나가는 동안 호스트 태스크가 취소되면 `TemporaryDirectory`가 정리되지 않던 문제를, 이제 정리를 보호된 취소 스코프에서 실행하여 수정했습니다([#1304](https://github.com/agronholm/anyio/pull/1304); @smurfix의 PR)

**4.14.2**

- `max_bytes`가 양의 정수가 아니면 `ValueError`를 발생시키도록 `ByteReceiveStream.receive()` 구현을 변경했습니다([#1191](https://github.com/agronholm/anyio/pull/1191))
- 리미터가 이벤트 루프 밖에서 인스턴스화되었을 때 `CapacityLimiter.total_tokens`가 `float("inf")`를 거부하던 문제를 수정했습니다. 어댑터 세터가 무한대를 동일성으로 검사하여(`value is math.inf`) 정확히 `math.inf` 싱글턴만 허용된 반면, 모든 백엔드 세터는 (`math.isinf()`를 사용하여) 모든 양의 무한대를 허용합니다([#1189](https://github.com/agronholm/anyio/pull/1189); @greymoth-jp의 PR).
- 워커 함수가 (비워지지 않는) 파이프 버퍼를 채울 만큼 충분한 데이터를 `sys.stderr`에 쓰면 `to_process.run_sync()`가 교착 상태에 빠지던 문제를 수정했습니다. 워커 프로세스는 이제 문서화된 동작과 일치하도록 `sys.stderr`도 `os.devnull`로 리디렉션합니다
- `TLSStream.wrap()`이 국제화(유니코드) 호스트 이름을 IDNA 2008 대신 (표준 라이브러리를 통해) IDNA 2003을 사용하여 피어 인증서와 대조하던 문제를 수정했습니다. 이로 인해 호스트 이름이 잘못된 인증서와 일치할 수 있었습니다([#1208](https://github.com/agronholm/anyio/pull/1208))
- `anyio.open_process()`(및 `run_process()`)가 실수로 `group` 인수의 값을 대신 전달하여 `extra_groups` 인수를 무시하던 문제를 수정했습니다([#1209](https://github.com/agronholm/anyio/pull/1209))
- 사용 가능한 토큰이 없을 때 `trio` 백엔드에서 `CapacityLimiter.acquire_nowait()`와 `CapacityLimiter.acquire_nowait_on_behalf_of()`가 `anyio.WouldBlock` 대신 `trio.WouldBlock`을 발생시키던 문제를 수정했습니다([#1218](https://github.com/agronholm/anyio/pull/1218))
- 토큰이 해제된 후 알림을 받은 대기자가 재개되기 전의 구간에 비블로킹 획득이 이루어지면 asyncio 백엔드의 `CapacityLimiter`가 토큰을 초과 부여하던 문제(`borrowed_tokens`가 `total_tokens`를 초과하고 `available_tokens`가 음수가 됨)를 수정했습니다. 해제된 토큰은 이제 깨어난 대기자를 위해 즉시 예약되므로, 비블로킹 획득은 올바르게 `WouldBlock`을 발생시킵니다([#1170](https://github.com/agronholm/anyio/issues/1170); @gaoflow의 PR)
- 부적절한 취소 스코프 중첩을 포함한 특정 조건에서 asyncio의 `CancelScope`가 취소를 전달할 때 불필요하게 CPU를 소모하던 문제를 수정했습니다([#1111](https://github.com/agronholm/anyio/issues/1111))

**4.14.1**

- 비동기 테스트가 결과(outcome) 예외(예: `pytest.skip()`, `pytest.xfail()` 또는 `pytest.fail()`)를 발생시키면 상위 스코프 비동기 픽스처의 해제(teardown)가 asyncio에서 `RuntimeError: Attempted to exit cancel scope in a different task than it was entered in`으로 실패하던 문제를 수정했습니다([#1179](https://github.com/agronholm/anyio/issues/1179); @EmmanuelNiyonshuti의 PR)
- 총 토큰 수로 0을 허용한다는 문서화된 동작과 달리, 리미터가 이벤트 루프 밖에서 인스턴스화되었을 때 `CapacityLimiter.total_tokens`가 `0` 값을 거부하던 문제를 수정했습니다([#1183](https://github.com/agronholm/anyio/pull/1183); @nyxst4ck의 PR)
- asyncio의 `Process.wait()`가 다른 백엔드처럼 프로세스가 종료되면 반환하지 않고, (예를 들어 손자 프로세스가 상속하여) 열린 채로 유지된 stdout/stderr를 기다리던 문제를 수정했습니다([#1174](https://github.com/agronholm/anyio/issues/1174); @tapetersen의 PR)
- 서브프로세스가 버퍼가 가득 찬 stdout 또는 stderr 파이프에 쓰느라 블록되었을 때 asyncio 백엔드에서 `Process.aclose()`가 교착 상태에 빠지던 문제를 수정했습니다. 이제 프로세스의 표준 스트림을 닫으면 기반 파이프 트랜스포트도 닫힙니다([#1166](https://github.com/agronholm/anyio/issues/1166); @tapetersen의 PR)

**4.14.0**

- Python 3.15 지원을 추가했습니다
- `itertools` 모듈의 비동기 구현을 추가했습니다([#998](https://github.com/agronholm/anyio/issues/998); @11kkw의 PR)
- 연결하기 전에 특정 로컬 포트에 바인딩할 수 있도록 `connect_tcp()`에 `local_port` 매개변수를 추가했습니다([#1067](https://github.com/agronholm/anyio/issues/1067); @nullwiz의 PR)
- 비동기 경로 및 파일 I/O 함수와 클래스에 사용자 정의 용량 리미터 지원을 추가했습니다
- 더 쉬운 asyncio 마이그레이션을 위해 (`TaskHandle`을 반환하는) `create_task()` 태스크 그룹 메서드를 추가했습니다([#1098](https://github.com/agronholm/anyio/pull/1098))
- `TaskGroup.start_soon()`이 `TaskHandle`을 반환하도록 변경했습니다
- `TaskGroup.start()`가 `TaskHandle`을 반환하도록 하는 옵션을 추가했습니다(이 경우 시작 값은 `start_value` 프로퍼티에 담김)
- 태스크 그룹의 취소 스코프를 취소하는 단축 수단으로 `TaskGroup`에 편의 메서드 `cancel()`을 추가했습니다
- 알려진 백엔드가 설치되어 있지 않을 때 설치 명령을 제안하도록 오류 메시지를 개선했습니다([#1115](https://github.com/agronholm/anyio/pull/1115); @EmmanuelNiyonshuti의 PR)
- 경로 객체를 반환하는 메서드에서 `Self`를 반환하여 서브클래스 타입을 보존하도록 `anyio.Path`를 개선했습니다([#1130](https://github.com/agronholm/anyio/issues/1130); @EmmanuelNiyonshuti의 PR)
- `anyio.Path.write_bytes()`의 매개변수 타입 어노테이션이 모든 `ReadableBuffer`를 받도록 변경하여, `pathlib.Path.write_bytes()`와 일치하게 `bytearray`와 `memoryview`를 받을 수 있게 했습니다([#1135](https://github.com/agronholm/anyio/issues/1135); @SAY-5의 PR)
- 여러 타입 어노테이션을 임의의 어웨이터블 대신 코루틴류 객체를 반환하는 콜러블만 받도록 변경했습니다:

  - `TaskGroup.start_soon()`
  - `TaskGroup.start()`
  - `anyio.from_thread.run()`

  이는 실수로 이루어진 v3.7.0의 이전 변경을 되돌립니다. ([#1153](https://github.com/agronholm/anyio/pull/1153))
- 모든 백엔드에서 런타임에 임의의 어웨이터블을 반환하는 콜러블을 지원하도록 `anyio.run`을 변경했습니다. 이전에는 asyncio에서만 작동했습니다([#1171](https://github.com/agronholm/anyio/pull/1171); @gschaffner의 PR)
- 여러 클래스(와 그 서브클래스)가 (`__weakref__`를 포함한) `__slots__`를 갖도록 변경했습니다:

  - `anyio.CancelScope`
  - `anyio.CapacityLimiter`
  - `anyio.Condition`
  - `anyio.Event`
  - `anyio.Lock`
  - `anyio.ResourceGuard`
  - `anyio.Semaphore`
- 워커 스레드에서 `check_cancelled()`를 통해 유발된 취소 예외가 취소 스코프를 벗어나던 문제를 수정했습니다([#1113](https://github.com/agronholm/anyio/issues/1113))
- `TaskGroup`에 두 번 이상 진입하면 명확한 오류 대신 `AttributeError`가 발생하던 문제를 수정했습니다([#1109](https://github.com/agronholm/anyio/issues/1109); @bahtya의 PR)
- `lru_cache`에 인수를 전달할 때 타입 정보가 손실되던 문제를 수정했습니다([#1104](https://github.com/agronholm/anyio/pull/1104); @Graeme22의 PR)
- asyncio 백엔드에서 비동기 제너레이터 픽스처의 `KeyboardInterrupt` 이후 테스트 재개를 수정했습니다([#1060](https://github.com/agronholm/anyio/issues/1060); @EmmanuelNiyonshuti의 PR)
- `console_script` 진입점을 사용할 때처럼 진입점 스크립트가 `.py`로 끝나지 않을 때 `to_process` 워커에서 `__main__`을 임포트하는 문제를 수정했습니다. ([#1027](https://github.com/agronholm/anyio/issues/1027); @tapetersen의 PR)
- `AF_UNIX` 수신 대기 소켓에 대해 `SocketListener.from_socket()`이 TCP 리스너를 반환하여 `accept()`가 `ENOTSUP`로 실패하던 문제를 수정했습니다([#1132](https://github.com/agronholm/anyio/issues/1132); @kudato의 PR)
- asyncio에서 기반 소켓 FD가 실제로 해제되기 전에 `UDPSocket.aclose()`와 `ConnectedUDPSocket.aclose()`가 반환되던 문제를 수정했습니다([#1147](https://github.com/agronholm/anyio/pull/1147); @matias-arrelid의 PR)
- `request.getfixturevalue`를 통해 비동기 픽스처에 동적으로 접근할 때 trio 백엔드 테스트 러너가 오류를 발생시키는 대신 무기한 멈추던 문제를 수정했습니다([#1148](https://github.com/agronholm/anyio/issues/1148); @EmmanuelNiyonshuti의 PR)
- 포털이 중지된 후 `BlockingPortal`을 통해 시작된 태스크를 취소하는 문제를 수정했습니다([#1013](https://github.com/agronholm/anyio/issues/1013); @puneetdixit200의 PR)
- `anyio.run()`을 통해 Trio 백엔드를 실행할 때 `backend_options`가 무시되던 문제를 수정했습니다. 이제 옵션은 문서화된 대로 다시 `trio.run()`에 키워드 인수로 전달됩니다(AnyIO 3 이후의 회귀)([#1161](https://github.com/agronholm/anyio/pull/1161); @Zac-HD의 PR)
- 해제 중에 취소된 대기자가 큐에 남아 발생하던 asyncio `Lock`과 `Semaphore`의 교착 상태를 수정했습니다([#1145](https://github.com/agronholm/anyio/pull/1145); @rasmusfaber, @x42005e1f 및 @agronholm의 PR)

**4.13.0**

- Python 3.9 지원을 중단했습니다
- `anyio.functools.lru_cache` 래퍼에 `ttl` 매개변수를 추가했습니다([#1073](https://github.com/agronholm/anyio/pull/1073); @Graeme22의 PR)
- `BinaryIO`만이 아니라 `IO[bytes]`를 받도록 파일 I/O 스트림의 타입 어노테이션을 넓혔습니다([#1078](https://github.com/agronholm/anyio/issues/1078))
- `pathlib.Path.is_reserved()`의 제거와 `pathlib.Path.__vfspath__()`의 추가로 인해 `anyio.Path`가 Python 3.15와 호환되지 않던 문제를 수정했습니다([#1061](https://github.com/agronholm/anyio/issues/1061); @veeceey의 PR)
- asyncio `SocketStream`이 발생시키는 `BrokenResourceError`에 원래 예외가 원인(cause)으로 포함되지 않던 문제를 수정했습니다([#1055](https://github.com/agronholm/anyio/issues/1055); @veeceey의 PR)
- pytest 플러그인을 사용할 때 `pytest.mark.parametrize`에서 “func”를 매개변수 이름으로 사용하면 발생하던 `TypeError`를 수정했습니다([#1068](https://github.com/agronholm/anyio/pull/1068); @JohnnyDeuss의 PR)
- `pytest_collection_modifyitems`를 통해 프로그래밍 방식으로 `anyio` 마커가 추가된 테스트를 pytest 플러그인이 실행하지 않던 문제를 수정했습니다([#422](https://github.com/agronholm/anyio/issues/422); @chbndrhnns의 PR)
- 취소 예외가 취소가 아닌 예외와 함께 예외 그룹에 포함되어 있을 때 asyncio의 `CancelScope`에서 누출되던 문제를 수정했습니다([#1091](https://github.com/agronholm/anyio/issues/1091); @gschaffner의 PR)
- 태스크가 취소되었지만 이미 알림을 받은 경우 `Condition.wait()`가 알림을 넘겨주지 않던 문제를 수정했습니다
- 프로세스 풀 종료 단계에서 조건이 뒤집혀 있어, 아직 실행 중인 풀 프로세스가 종료되지 않던 문제를 수정했습니다([#1074](https://github.com/agronholm/anyio/pull/1074); @bysiber의 PR)

**4.12.1**

- 현재 (v4.12.0부터) 비공개 `NoCurrentAsyncBackend` 예외를 발생시키는 모든 함수가 대신 공개 `NoEventLoopError` 예외를 발생시키도록 변경했습니다([#1048](https://github.com/agronholm/anyio/issues/1048))
- `anyio.functools.lru_cache`가 인스턴스 메서드에서 작동하지 않던 문제를 수정했습니다([#1042](https://github.com/agronholm/anyio/issues/1042))

**4.12.0**

- Python 3.14 이상에서 AnyIO의 태스크 그룹을 사용할 때 asyncio의 [task call graphs](https://docs.python.org/3/library/asyncio-graph.html) 지원을 추가했습니다([#1025](https://github.com/agronholm/anyio/pull/1025))
- `functools` 모듈의 비동기 구현을 추가했습니다([#1001](https://github.com/agronholm/anyio/pull/1001))
- Windows에서 [winloop](https://github.com/Vizonex/Winloop) 구현을 통한 `uvloop=True` 지원을 추가했습니다([#960](https://github.com/agronholm/anyio/pull/960); @Vizonex의 PR)
- `anyio.lowlevel.RunVar`를 컨텍스트 관리자로 사용할 수 있는 지원을 추가했습니다([#1003](https://github.com/agronholm/anyio/pull/1003))
- 공개 하위 모듈(`anyio.lowlevel` 등)에 `__all__` 선언을 추가했습니다([#1009](https://github.com/agronholm/anyio/pull/1009))
- `CapacityLimiter`의 토큰 수를 0으로 설정하는 기능을 추가했습니다([#1019](https://github.com/agronholm/anyio/pull/1019); Trio를 사용할 때는 Python 3.10 이상 필요)
- `anyio.Path.glob()`과 `anyio.Path.rglob()`에 path-like 객체 지원과 함께 `case_sensitive`와 `recurse_symlinks` 매개변수를 추가했습니다([#1033](https://github.com/agronholm/anyio/pull/1033); @northisup의 PR)
- 직접 의존성에서 `sniffio`를 제외하고 `get_available_backends()` 함수를 추가했습니다([#1021](https://github.com/agronholm/anyio/pull/1021))
- asyncio에서 `Process.stdin.send()`가 `ClosedResourceError`와 `BrokenResourceError`를 발생시키지 않던 문제를 수정했습니다. 이전에는 이러한 경우 AnyIO가 아닌 예외가 발생했습니다([#671](https://github.com/agronholm/anyio/issues/671); @gschaffner의 PR)
- asyncio에서 `Process.stdin.send()`가 데이터를 쓰기 전에 체크포인트를 수행하지 않던 문제를 수정했습니다([#1002](https://github.com/agronholm/anyio/issues/1002); @gschaffner의 PR)
- `BlockingPortal.start_task_soon()`에서 얻은 `Future`를 취소해도 때때로 비동기 함수가 취소되지 않던 경쟁 조건을 수정했습니다([#1011](https://github.com/agronholm/anyio/issues/1011); @gschaffner의 PR)
- pytest 플러그인이 있으면 이전 버전의 pytest(<= 6.1.2)가 깨지던 문제를 수정했습니다([#1028](https://github.com/agronholm/anyio/issues/1028); @saper의 PR)
- asyncio 백엔드를 사용할 때 프로세스 풀을 종료하는 동안 드물게 발생하던 `RuntimeError: Set changed size during iteration`을 수정했습니다([#985](https://github.com/agronholm/anyio/issues/985))

**4.11.0**

- 취소 이유 지원(`CancelScope.cancel()`의 `reason` 매개변수)을 추가했습니다([#975](https://github.com/agronholm/anyio/pull/975))
- Trio의 최소 버전을 v0.31.0으로 올렸습니다
- `anyio.lowlevel.current_token()`의 반환 값을 `token` 키워드 인수로 `anyio.from_thread.run()`과 `anyio.from_thread.run_sync()`에 전달하여 외부(워커가 아닌) 스레드에서 이벤트 루프에 진입하는 기능을 추가했습니다([#256](https://github.com/agronholm/anyio/issues/256))
- pytest 플러그인이 모든 비동기 테스트를 자동으로 처리하게 하는 pytest 옵션(`anyio_mode = "auto"`)을 추가했습니다([#971](https://github.com/agronholm/anyio/pull/971))
- asyncio와의 기능 동등성을 위해 `anyio.Condition.wait_for()` 메서드를 추가했습니다([#974](https://github.com/agronholm/anyio/pull/974))
- `anyio.abc.TaskStatus`의 기본 타입 인수를 `Any`에서 `None`으로 변경했습니다([#964](https://github.com/agronholm/anyio/pull/964))
- `local_port=0`일 때 모든 소켓 리스너에 동일한 임시 포트가 사용되도록 보장하게 TCP 리스너 동작을 수정했습니다([#857](https://github.com/agronholm/anyio/issues/857); @11kkw 및 @agronholm의 PR)
- 이전에 `send()`에서 `BrokenResourceError`를 발생시킨 TCP 스트림이, 스트림이 닫힌 후 asyncio에서는 여전히 `BrokenResourceError`를 발생시키지만 Trio에서는 `ClosedResourceError`를 발생시키던 Trio와 asyncio 사이의 불일치를 수정했습니다. 이제 이 상황에서 둘 다 `ClosedResourceError`를 발생시킵니다. ([#671](https://github.com/agronholm/anyio/issues/671))

**4.10.0**

- 사용자가 버퍼에 직접 데이터를 주입할 수 있도록 `BufferedByteReceiveStream` 클래스에 `feed_data()` 메서드를 추가했습니다
- 기존 소켓을 리스너 또는 소켓 스트림으로 감싸는 다양한 클래스 메서드를 추가했습니다:

  - `SocketListener.from_socket()`
  - `SocketStream.from_socket()`
  - `UNIXSocketStream.from_socket()`
  - `UDPSocket.from_socket()`
  - `ConnectedUDPSocket.from_socket()`
  - `UNIXDatagramSocket.from_socket()`
  - `ConnectedUNIXDatagramSocket.from_socket()`
- 바이트나 객체를 교환하기 위해 다양한 원격 또는 로컬 엔드포인트에 투명하게 연결하는, 연결 가능한 스트림 클래스의 계층 구조를 추가했습니다
- `BufferedByteReceiveStream`의 전이중 변형인 `BufferedByteStream`을 추가했습니다
- 다른 컨텍스트 관리자, 특히 취소 스코프나 태스크 그룹을 내장하는 클래스를 작성하는 데 도움이 되는 컨텍스트 관리자 믹스인 클래스(`anyio.ContextManagerMixin`과 `anyio.AsyncContextManagerMixin`)를 추가했습니다([#905](https://github.com/agronholm/anyio/pull/905); @agronholm 및 @tapetersen의 PR)
- `start_blocking_portal()`에서 스레드 이름을 지정하는 기능을 추가했습니다([#818](https://github.com/agronholm/anyio/issues/818); @davidbrochart의 PR)
- 소켓을 닫기 전에 `anyio.wait_readable`과 `anyio.wait_writable`을 깨울 수 있도록 `anyio.notify_closing`을 추가했습니다. 무엇보다도 이는 `ProactorEventLoop`에서 OSError를 방지합니다. ([#896](https://github.com/agronholm/anyio/pull/896); @graingert의 PR)
- EuroPython 2025 스프린트의 여러 문서 개선 사항을 반영했습니다(스프린트 참가자 Emmanuel Okedele, Jan Murre, Euxenia Miruna Goia, Christoffer Fjord 님께 특별히 감사드립니다)
- asyncio의 API 대신 AnyIO의 API를 사용하려는 이유를 설명하는 문서 페이지를 추가했습니다
- Python 3.14 이상에서 공개 `concurrent.interpreters` API를 사용하도록 `to_interpreters` 모듈을 업데이트했습니다
- Python 3.14.0a7에서 `anyio.Path.copy()`와 `anyio.Path.copy_into()`가 실패하던 문제를 수정했습니다
- 비동기 컨텍스트 관리자의 `__aexit__` 반환 어노테이션을 수정했습니다. 예외를 억제할 수 있는 컨텍스트 관리자는 `bool`을, 그렇지 않으면 `None`을 반환해야 합니다. ([#913](https://github.com/agronholm/anyio/pull/913); @Enegg의 PR)
- 버퍼 크기가 `max_size`를 초과할 때만 롤오버가 발생하도록 `SpooledTemporaryFile`의 롤오버 경계 검사를 수정했습니다([#915](https://github.com/agronholm/anyio/pull/915); @11kkw의 PR)
- 테스트 및 문서 의존성을 extras에서 의존성 그룹으로 마이그레이션했습니다
- `anyio.to_interpreter`와 Python 3.14.0b2의 호환성을 수정했습니다([#926](https://github.com/agronholm/anyio/issues/926); @hroncok의 PR)
- Python 3.14에서 `finally` 안의 `return`에 대한 `SyntaxWarning`을 수정했습니다([#816](https://github.com/agronholm/anyio/issues/816))
- RunVar 이름 충돌을 수정했습니다. 이름이 같은 RunVar 인스턴스는 저장소를 공유해서는 안 됩니다([#880](https://github.com/agronholm/anyio/issues/880); @vimfu의 PR)
- `BrokenWorkerIntepreter` 예외의 이름을 `BrokenWorkerInterpreter`로 바꿨습니다. 이전 이름은 사용 중단된 별칭으로 사용할 수 있습니다. ([#938](https://github.com/agronholm/anyio/pull/938); @ayussh-verma의 PR)
- asyncio의 `CapacityLimiter`에서 리미터를 획득하기 위해 대기 중인 태스크가 취소되고, 이후 취소가 전달되기 전에 리미터로부터 토큰을 부여받은 다음, 대기 중인 다음 태스크에 알리지 못하던 예외적인 경우를 수정했습니다([#947](https://github.com/agronholm/anyio/issues/947))

**4.9.0**

- 임시 파일 처리에 대한 비동기 지원을 추가했습니다([#344](https://github.com/agronholm/anyio/issues/344); @11kkw의 PR)
- AnyIO `pytest` 플러그인에 4개의 새 픽스처를 추가했습니다:

  - `free_tcp_port_factory`: 사용되지 않는 TCP 포트 번호를 생성하는 콜러블을 반환하는 세션 스코프 픽스처
  - `free_udp_port_factory`: 사용되지 않는 UDP 포트 번호를 생성하는 콜러블을 반환하는 세션 스코프 픽스처
  - `free_tcp_port`: `free_tcp_port_factory` 픽스처를 호출하여 비어 있는 TCP 포트 번호를 생성하는 함수 스코프 픽스처
  - `free_udp_port`: `free_udp_port_factory` 픽스처를 호출하여 비어 있는 UDP 포트 번호를 생성하는 함수 스코프 픽스처
- `anyio.open_process()`, `asyncio.create_subprocess_…()`, `trio.run_process()`, `subprocess.run()`이 이미 받는 것과 유사한 `stdin` 인수를 `anyio.run_process()`에 추가했습니다(@jmehnle의 PR)
- Python 3.14에서 `anyio.Path`에 `info` 프로퍼티를 추가했습니다
- Python에서 IPv6 지원이 비활성화된 경우 (유효하지 않은) IPv6 이름 확인 결과를 무시하도록 `anyio.getaddrinfo()`를 변경했습니다
- `MemoryObjectReceiveStream.receive()`에서 발생하는 `EndOfStream`의 예외 체인에서, 단지 구현 세부 사항일 뿐이며 혼란을 일으키던 `AttributeError`를 제외하도록 변경했습니다
- `TaskGroup.__aexit__`에서 `ExceptionGroups`를 발생시킬 때의 예외 체이닝으로 인해, asyncio에서 `TaskGroup` 중첩 수준에 따라 트레이스백 포매팅이 제곱으로 증가하던 문제를 수정했습니다([#863](https://github.com/agronholm/anyio/issues/863); @tapetersen의 PR)
- Python 3.13에서 `anyio.Path.iterdir()`이 블로킹 호출을 하던 문제를 수정했습니다([#873](https://github.com/agronholm/anyio/issues/873); @cbornet 및 @agronholm의 PR)
- 예외를 발생시킬 때 `connect_tcp()`가 트레이스백에 순환 참조를 만들던 문제를 수정했습니다([#809](https://github.com/agronholm/anyio/pull/809); @graingert의 PR)
- asyncio에서 `anyio.to_thread.run_sync()`가 다음 작업 항목이 올 때까지 컨텍스트, 함수, 인수 등의 참조를 불필요하게 유지하던 문제를 수정했습니다(@Wankupi의 PR)

**4.8.0**

- Python 3.13 이상에서 서브인터프리터로 함수를 실행하는 **실험적** 지원을 추가했습니다
- Python 3.14에서 사용할 수 있는 `copy()`, `copy_into()`, `move()`, `move_into()` 메서드의 지원을 `anyio.Path`에 추가했습니다
- 예상되는 Trio와 유사한 태스크 스케줄링 의미 체계를 보존하기 위해, `asyncio.create_eager_task_factory()`로 생성한 태스크 팩토리를 사용하더라도 asyncio의 `TaskGroup`이 항상 태스크를 즉시 실행하지 않는 방식(non-eager)으로 생성하도록 변경했습니다(@agronholm 및 @graingert의 PR)
- 셀렉터 스레드를 깨우는 소켓 쌍에 `SO_RCVBUF`, `SO_SNDBUF`, `TCP_NODELAY`를 설정했습니다(이로써 `ProactorEventLoop`를 사용할 때 `wait_readable()`과 `wait_writable()`의 성능이 개선될 것입니다)([#836](https://github.com/agronholm/anyio/pull/836); @graingert의 PR)
- `nest-asyncio`를 사용할 때 발생하던 `AssertionError`를 수정했습니다([#840](https://github.com/agronholm/anyio/issues/840))
- 여러 컨텍스트 관리자의 `__exit__` 메서드의 반환 타입 어노테이션을 수정했습니다([#847](https://github.com/agronholm/anyio/issues/847); @Enegg의 PR)

**4.7.0**

- asyncio의 즉시(eager) 태스크 팩토리와 함께 작동하도록 `TaskGroup`을 업데이트했습니다([#764](https://github.com/agronholm/anyio/issues/764))
- `.fileno()` 메서드가 있는 객체나 정수 핸들을 받는 `wait_readable()`과 `wait_writable()` 함수를 추가하고, 이제 쓸모없어진 버전(`wait_socket_readable()`과 `wait_socket_writable()`)을 사용 중단했습니다(@davidbrochart의 PR)
- 비동기 백엔드가 바인딩되기 전에도 `set()`이 작동하도록 `EventAdapter`(바인딩된 비동기 백엔드가 없는 `Event`)를 변경했습니다([#819](https://github.com/agronholm/anyio/issues/819))
- (asyncio + Windows에서 기본으로 사용되는) `ProactorEventLoop`에서 `wait_readable()`과 `wait_writable()` 지원을 추가했습니다
- DNS 실패 상황에서 오해를 일으키던 `ValueError`를 수정했습니다([#815](https://github.com/agronholm/anyio/issues/815); @graingert의 PR)
- `anyio.AsyncFile` 클래스의 `readinto()`와 `readinto1()` 메서드의 반환 타입 어노테이션을 수정했습니다([#825](https://github.com/agronholm/anyio/issues/825))
- Python >= 3.11의 정리 코드에서 asyncio의 `TaskInfo.has_pending_cancellation()`이 거짓 양성을 반환하던 문제를 수정했습니다([#832](https://github.com/agronholm/anyio/issues/832); @gschaffner의 PR)
- asyncio에서 취소된 취소 스코프가 종료 시 취소된 부모 스코프로 `CancelledError`를 전파할 때 `asyncio.Task.uncancel`을 호출하던 문제를 수정했습니다([#790](https://github.com/agronholm/anyio/pull/790); @gschaffner의 PR)

**4.6.2**

- 매개변수화된 비동기 픽스처의 사용을 막던, ([#807](https://github.com/agronholm/anyio/pull/807))로 인한 회귀를 수정했습니다

**4.6.1**

이 릴리스에는 v4.5.1과 v4.6.0의 모든 변경 사항과 더불어 다음이 포함됩니다:

- 예외를 발생시킬 때 TaskGroup과 CancelScope가 트레이스백에 순환 참조를 만들던 문제를 수정했습니다([#806](https://github.com/agronholm/anyio/pull/806)) (@graingert의 PR)

**4.6.0**

이 릴리스는 Python 3.8 지원이 중단된 v4.5.0의 후속 버전이며, v4.5.1의 변경 사항을 포함하지 않습니다.

- Python 3.8 지원을 중단했습니다(취소 메시지 지원 없이는 [#698](https://github.com/agronholm/anyio/issues/698)을 해결할 수 없기 때문)
- 종료 중인 태스크 그룹이 취소된 취소 스코프 안에 있을 때, 해당 태스크 그룹이 끝나기를 기다리는 동안 asyncio에서 CPU를 100% 사용하던 문제를 수정했습니다([#695](https://github.com/agronholm/anyio/issues/695))
- 바깥쪽 취소 스코프가 사실상 취소되었을 때 asyncio의 취소 스코프가 종료 시 `CancelledError`를 전파하지 않던 문제를 수정했습니다([#698](https://github.com/agronholm/anyio/issues/698))
- 대기할 자식 태스크가 없으면 asyncio 태스크 그룹이 종료 시 이벤트 루프에 제어를 넘기지 않던 문제를 수정했습니다
- 태스크 그룹에 실행 중인 자식 태스크가 있을 때, 해당 태스크 그룹에 속한 asyncio 취소 스코프의 태스크 취소 해제(uncancellation)가 일관되지 않던 문제를 수정했습니다

**4.5.1**

v4.6.0에서 Python 3.8 지원이 중단되었으므로, 이 중간 릴리스는 Python 3.8에 회귀 수정을 제공하기 위해 만들어졌으며 v4.6.1에도 있는 몇 가지 다른 수정을 추가합니다.

- asyncio의 같은 태스크에서 락을 두 번 획득하면 `RuntimeError`를 발생시키는 대신 멈추던 문제를 수정했습니다([#798](https://github.com/agronholm/anyio/issues/798))
- 클래스 기반 테스트에서 비동기 픽스처의 `self`가 테스트의 `self`와 다르던 문제를 수정했습니다([#633](https://github.com/agronholm/anyio/issues/633)) (@agronholm 및 @graingert의 PR)
- Windows에서 [truststore](https://github.com/sethmlarson/truststore) SSL 인증서를 사용할 때 인증서 검증 오류가 발생하면 `TLSStream`에서 `TypeError`가 발생하던 문제를 수정했습니다([#795](https://github.com/agronholm/anyio/issues/795))
- 현재 Python 버전이 `anyio.Path`의 여러 메서드에 부과하는 제한에 관한 문서를 바로잡고, 3.12 이전 Python 버전에서는 `is_junction` 메서드를 사용할 수 없게 했습니다([#794](https://github.com/agronholm/anyio/issues/794))

**4.5.0**

- asyncio에서 `anyio.Lock`과 `anyio.Semaphore`의 성능을 개선했습니다(최대 50 %까지)
- 안전성을 희생하여 성능을 더욱 높이기 위해 `anyio.Lock`과 `anyio.Semaphore`에 `fast_acquire` 매개변수를 추가했습니다(경합이 없으면 `acquire()`가 제어를 넘기지 않음)
- Python 3.13에 새로 추가된 `from_uri()`, `full_match()`, `parser` 메서드/프로퍼티의 지원을 `anyio.Path`에 추가했습니다([#737](https://github.com/agronholm/anyio/issues/737))
- `run_process()`와 `open_process()`에 더 많은 키워드 인수 지원을 추가했습니다: `startupinfo`, `creationflags`, `pass_fds`, `user`, `group`, `extra_groups`, `umask`([#742](https://github.com/agronholm/anyio/issues/742))
- `subprocess.Popen`처럼 path-like 인수를 허용하도록 `run_process()`와 `open_process()`의 타입 어노테이션과 `PathLike` 지원을 개선했습니다
- 더 쉽게 식별할 수 있도록 닫히지 않은 메모리 객체 스트림의 `ResourceWarning`에 해당 스트림의 주소를 포함하도록 변경했습니다
- “남아서 서성이는(loitering) 이벤트 루프” 사용 사례를 수용하기 위해 `start_blocking_portal()`이 항상 데몬 스레드를 사용하도록 변경했습니다
- Trio의 최소 버전을 v0.26.1로 올렸습니다
- `item`이 정의되지 않았을 때의 `MemoryObjectItemReceiver`의 `__repr__()`을 수정했습니다([#767](https://github.com/agronholm/anyio/pull/767); @Danipulok의 PR)
- `__main__.__file__`이 존재하지 않는 디렉터리의 파일을 가리키면 `to_process.run_sync()`가 초기화에 실패하던 문제를 수정했습니다([#696](https://github.com/agronholm/anyio/issues/696))
- 출력이 읽히기 전에 서브프로세스가 일찍 닫히면 asyncio에서 발생하던 `AssertionError: feed_data after feed_eof`를 수정했습니다([#490](https://github.com/agronholm/anyio/issues/490))
- asyncio의 `TaskInfo.has_pending_cancellation()`이 보호된 스코프를 따르지 않던 문제를 수정했습니다([#771](https://github.com/agronholm/anyio/issues/771); @gschaffner의 PR)
- `ProactorEventLoop`(Windows)로 asyncio를 사용할 때 `SocketStream.receive()`가 `bytes` 대신 `bytearray`를 반환하던 문제를 수정했습니다([#776](https://github.com/agronholm/anyio/issues/776))
- 활성 태스크 그룹 안에서 pytest 테스트 세션의 디버거를 종료하면 (종료 예외가 예외 그룹에 담겨 도착하기 때문에) 테스트 세션이 종료되는 대신 테스트가 실패하던 문제를 수정했습니다
- v4.2에서 깨진 UNIX 소켓의 Linux 추상 네임스페이스 지원을 수정했습니다([#781](https://github.com/agronholm/anyio/issues/781); @tapetersen의 PR)
- `KeyboardInterrupt`(ctrl+c)가 asyncio pytest 러너를 멈추게 하던 문제를 수정했습니다

**4.4.0**

- 그렇지 않으면 여러 개의 블로킹 포털이 필요했을 비동기 인터페이스의 동기 대응물을 구성하는 데 도움이 되는 `BlockingPortalProvider` 클래스를 추가했습니다
- 자식 클래스가 `__slots__`를 사용할 수 있도록 `AsyncResource`에 `__slots__`를 추가했습니다([#733](https://github.com/agronholm/anyio/pull/733); Justin Su의 PR)
- `TaskInfo.has_pending_cancellation()` 메서드를 추가했습니다
- `task_status.started()`를 호출한 후 첫 번째 체크포인트에 도달하기 전에, `start()` 메서드로 생성된 TaskGroup의 태스크를 취소하면 발생하던 잘못된 `RuntimeError: called 'started' twice on the same task status`를 수정했습니다([#706](https://github.com/agronholm/anyio/issues/706); Dominik Schwabe의 PR)
- asyncio에서 `TaskGroup.start()`의 두 가지 버그를 수정했습니다:

  - `task_status.started()`를 호출한 후 첫 번째 체크포인트에 도달하기 전에, `start()` 메서드로 생성된 TaskGroup의 태스크를 취소하면 발생하던 잘못된 `RuntimeError: called 'started' twice on the same task status`를 수정했습니다([#706](https://github.com/agronholm/anyio/issues/706); Dominik Schwabe의 PR)
  - `TaskGroup.start()` 호출이 취소되면 전체 태스크 그룹이 취소되던 문제를 수정했습니다([#685](https://github.com/agronholm/anyio/issues/685), [#710](https://github.com/agronholm/anyio/issues/710))
- 같은 백엔드의 여러 이벤트 루프가 별도의 스레드에서 실행되면서 동시에 AnyIO를 처음 사용하려고 할 때 크래시를 일으키던 경쟁 조건을 수정했습니다([#425](https://github.com/agronholm/anyio/issues/425); David Jiricek 및 Ganden Schaffner의 PR)
- 취소 작업을 자식 스코프로 연쇄시킬 때 asyncio의 취소 전달이 잘못된 취소 스코프의 취소 카운터를 증가시켜 호스트 태스크의 취소를 해제하지 못하던 문제를 수정했습니다([#716](https://github.com/agronholm/anyio/issues/716))
- 타입이 지정된 어트리뷰트의 게터가 `KeyError`를 발생시키면 잘못된 `TypedAttributeLookupError`가 발생하던 문제를 수정했습니다
- `anyio.run()`에서 `debug` 플래그를 설정할 때 asyncio 백엔드가 `PYTHONASYNCIODEBUG` 환경 변수를 따르지 않던 문제를 수정했습니다
- 읽기 버퍼에 데이터도 있는 경우 asyncio에서 `SocketStream.receive()`가 EOF를 감지하지 못하던 문제를 수정했습니다([#701](https://github.com/agronholm/anyio/issues/701))
- 항목을 받기 위해 대기 중이지만 보류 중인 취소가 있는 수신자에게 항목이 전달되면 `MemoryObjectStream`이 해당 항목을 누락시키던 문제를 수정했습니다([#728](https://github.com/agronholm/anyio/issues/728))
- 닫히지 않은 채 가비지 컬렉션된 `MemoryObjectReceiveStream`과 `MemoryObjectSendStream`에 대해 `ResourceWarning`을 발생시킵니다(Andrey Kazantcev의 PR)
- 거짓으로 평가되는 항목을 보내기 위해 대기하는 동안 대응하는 마지막 `MemoryObjectReceiveStream`이 닫힐 때 `MemoryObjectSendStream.send()`가 `BrokenResourceError`를 발생시키지 않던 문제를 수정했습니다([#731](https://github.com/agronholm/anyio/issues/731); Ganden Schaffner의 PR)

**4.3.0**

- `anyio.Path.relative_to()`에 Python 3.12의 `walk_up` 키워드 인수 지원을 추가했습니다(Colin Taylor의 PR)
- `trio` 백엔드에서 `total_tokens`를 키워드 인수로 `anyio.CapacityLimiter()`에 전달하는 것이 작동하지 않던 문제를 수정했습니다([#515](https://github.com/agronholm/anyio/issues/515))
- `Process.aclose()`가 취소될 때 필요한 최소 수준의 정리를 수행하지 않던 문제를 수정했습니다. 이전에는 다음과 같았습니다:

  - `Process.aclose()`가 취소되면 고아 프로세스가 누출될 수 있었습니다
  - `run_process()`가 취소되면 아주 잠깐 고아 프로세스가 누출될 수 있었습니다.
  - Trio에서 `Process.aclose()`나 `run_process()`가 취소되면 표준 스트림이 닫히지 않은 채로 남을 수 있었습니다

  (Ganden Schaffner의 PR)
- asyncio에서 `Process.stdin.aclose()`, `Process.stdout.aclose()`, `Process.stderr.aclose()`가 체크포인트를 포함하지 않던 문제를 수정했습니다(Ganden Schaffner의 PR)
- 타입이 지정된 어트리뷰트를 직접 제공하는 방법에 관한 문서를 수정했습니다

**4.2.0**

- `connect_unix`, `create_unix_listeners`, `create_unix_datagram_socket`, `create_connected_unix_datagram_socket`에 `byte` 기반 경로 지원을 추가했습니다. (Lura Skye의 PR)
- `Event`와 `CapacityLimiter` 클래스를 이벤트 루프 스레드 밖에서 인스턴스화할 수 있게 했습니다
- 타입 어노테이션을 폭넓게 개선하고 수정했습니다. 무엇보다도, 가변 위치 인수를 받는 많은 함수와 메서드가 이제 PEP 646 `TypeVarTuple`을 사용하여 정적 타입 검사기가 위치 인수의 유효성을 검사할 수 있습니다. 이러한 변경은 다음을 포함한 수많은 메서드와 함수에 영향을 주었습니다:

  - `anyio.run()`
  - `TaskGroup.start_soon()`
  - `anyio.from_thread.run()`
  - `anyio.from_thread.run_sync()`
  - `anyio.to_thread.run_sync()`
  - `anyio.to_process.run_sync()`
  - `BlockingPortal.call()`
  - `BlockingPortal.start_task_soon()`
  - `BlockingPortal.start_task()`

  ([#560](https://github.com/agronholm/anyio/issues/560)도 해결함)
- Typeshed와 일치하도록 `anyio.Path`의 여러 타입 어노테이션을 수정했습니다:

  - `anyio.Path.__lt__()`
  - `anyio.Path.__le__()`
  - `anyio.Path.__gt__()`
  - `anyio.Path.__ge__()`
  - `anyio.Path.__truediv__()`
  - `anyio.Path.__rtruediv__()`
  - `anyio.Path.hardlink_to()`
  - `anyio.Path.samefile()`
  - `anyio.Path.symlink_to()`
  - `anyio.Path.with_segments()`

  (Ganden Schaffner의 PR)
- asyncio에서 `CapacityLimiter`의 총 토큰 수를 조정할 때, 특정 예외적인 경우에 리미터를 획득하려고 대기 중인 태스크를 깨우지 못하던 문제를 수정했습니다(Egor Blagov의 도움으로 수정)
- asyncio 백엔드에서 `loop_factory`와 `use_uvloop` 옵션이 사용되지 않던 문제를 수정했습니다([#643](https://github.com/agronholm/anyio/issues/643))
- 태스크 그룹을 호스팅하는 태스크가 보호된 취소 스코프 안에 있을 때, asyncio에서 태스크 그룹으로부터 자식 태스크로 취소가 전파되던 문제를 수정했습니다([#642](https://github.com/agronholm/anyio/issues/642))

**4.1.0**

- Trio v0.23의 API 변경에 맞게 조정했습니다:

  - `cancellable` 대신 `abandon_on_cancel` 키워드 인수를 사용하여 `trio.to_thread.run_sync()`를 호출합니다
  - 태스크 그룹을 종료할 때의 체크포인트를 제거했습니다
  - `anyio.to_thread.run_sync()`의 `cancellable` 인수 이름을 `abandon_on_cancel`로 바꿨습니다(그리고 이전 매개변수 이름을 사용 중단했습니다)
  - Trio의 최소 버전을 v0.23으로 올렸습니다
- `anyio.from_thread.check_cancelled()`를 통한 자발적 스레드 취소 지원을 추가했습니다
- trio의 최소 버전을 v0.23으로 올렸습니다
- 공개 API에 `ResourceGuard` 클래스를 노출했습니다([#627](https://github.com/agronholm/anyio/issues/627))
- 일부 경우에 상위 스코프 비동기 제너레이터 픽스처를 실행할 때 발생하던 `RuntimeError: Runner is closed`를 수정했습니다([#619](https://github.com/agronholm/anyio/issues/619))
- `except*` 블록에서 취소 예외를 다시 발생시키면 취소 스코프 밖으로 잘못 전파되던 `asyncio`와 `trio` 사이의 차이를 수정했습니다([#634](https://github.com/agronholm/anyio/issues/634))

**4.0.0**

- **하위 호환되지 않음** AnyIO 자체의 `ExceptionGroup` 클래스를 PEP 654의 `BaseExceptionGroup`과 `ExceptionGroup`으로 교체했습니다
- **하위 호환되지 않음** 취소 의미 체계 변경:

  - 태스크 그룹에서 발생하는 모든 예외는 이제 `ExceptionGroup`(하나 이상의 `BaseException`이 포함된 경우 `BaseExceptionGroup`) 안에 중첩됩니다
  - 자식 태스크가 생성되지 않았고 바깥쪽 취소 스코프가 이전에 취소된 경우, asyncio에서 태스크 그룹이 종료 시 취소 예외를 발생시키지 않던 문제를 수정했습니다
  - 대기해야 할 실행 중인 자식 태스크가 있는지와 관계없이 `TaskGroup`을 종료하면 항상 양보 지점(yield point)을 거치도록 보장했습니다
  - asyncio에서 취소 스코프는 완료된 퓨처로 재개되도록 예약된 태스크의 취소를 미룹니다
  - asyncio와 Python 3.9/3.10에서 취소 스코프는 이제 취소 메시지가 스코프와 일치하는 경우에만 취소 예외를 억제합니다
  - 모든 백엔드의 태스크 그룹은 이제 바깥쪽 취소 스코프가 취소되고 그룹에서 취소 예외 외의 예외가 발생하지 않은 경우 단일 취소 예외를 발생시킵니다
- **하위 호환되지 않음** pytest 플러그인이 모든 테스트와 픽스처를 같은 태스크에서 실행하도록 변경하여, 픽스처가 테스트와 다른 픽스처를 위해 컨텍스트 변수를 설정할 수 있게 했습니다
- **하위 호환되지 않음** Python 3.12부터 여러 인수를 전달하는 것이 사용 중단되었으므로, `anyio.Path.relative_to()`와 `anyio.Path.is_relative_to()`가 하나의 인수만 받도록 변경했습니다
- **하위 호환되지 않음** 구식 코루틴 함수(`@asyncio.coroutine`)로부터 태스크를 생성하는 기능의 지원을 중단했습니다
- **하위 호환되지 않음** `asyncio.Runner`를 수용하기 위해 `asyncio` 백엔드의 `policy` 옵션이 `loop_factory`로 변경되었습니다
- `asyncio` 백엔드에서 `anyio.run()`이 `asyncio.Runner`(또는 3.11 이전 Python에서는 그 백포트 버전)를 사용하도록 변경했습니다
- Python 3.7 지원을 중단했습니다
- Python 3.12 지원을 추가했습니다
- trio의 최소 버전을 v0.22로 올렸습니다
- `anyio.Path.is_junction()`과 `anyio.Path.walk()` 메서드를 추가했습니다
- UNIX 데이터그램 소켓을 생성하는 `create_unix_datagram_socket`과 `create_connected_unix_datagram_socket`을 추가했습니다(Jean Hominal의 PR)
- asyncio에서 `from_thread.run`과 `from_thread.run_sync`가 sniffio를 설정하지 않던 문제를 수정했습니다. 그 결과:

  - asyncio에서 sniffio에 의존하는 함수를 호출하는 데 `from_thread.run_sync`를 사용하면 실패하던 문제를 수정했습니다
  - trio나 curio를 실행하는 스레드에서 asyncio의 sniffio에 의존하는 함수를 호출하는 데 `from_thread.run`을 사용하면 실패하던 문제를 수정했습니다
  - trio나 curio를 실행하는 스레드에서 `from_thread.start_blocking_portal(backend="asyncio")`를 사용할 때 발생하던 교착 상태를 수정했습니다(Ganden Schaffner의 PR)
- 타입 어노테이션을 개선했습니다:

  - `create_memory_object_stream`의 `item_type` 인수가 사용 중단되었습니다. 스트림이 처리하는 항목 타입을 나타내려면 대신 `create_memory_object_stream[T_Item]()`을 사용하십시오. 인스턴스화할 수 없는 항목 타입으로 메모리 객체 스트림에 어노테이션을 지정할 때 타입 검사가 더 이상 실패하지 않을 것입니다(Ganden Schaffner의 PR)
- 취소 스코프가 취소 예외를 억제했는지 사용자에게 알려 주는 `CancelScope.cancelled_caught` 프로퍼티를 추가했습니다
- 기한에 도달하기 전에 취소 스코프가 취소되었을 때 `fail_after()`가 부당한 `TimeoutError`를 발생시키던 문제를 수정했습니다
- 태스크가 받을 항목이 큐에 들어간 후(그러나 태스크가 실제로 항목을 받기 전에) 작업이 취소되면, `MemoryObjectReceiveStream.receive()`가 asyncio에서 수신 태스크를 취소된 상태로 남게 하던 문제를 수정했습니다
- asyncio에서 `TaskGroup.start()`가 외부의 취소에 반응하지 않던 문제를 수정했습니다
- `BlockingPortal`에서 시작된 태스크가 취소될 때 동기 리스너(`concurrent.futures.wait()`)에 알리지 않던 문제를 수정했습니다
- asyncio에서 이벤트가 아직 설정되지 않은 경우의 `Event.wait()`에서 불필요한 추가 대기 사이클을 제거했습니다
- `to_process.run_sync()` 호출의 일부로 5분 넘게 유휴 상태였던 프로세스가 정리될 때, `anyio.to_process()`가 생성한 프로세스가 프로세스 풀에서 사용할 수 없는 상태로 “유실”되어 메모리 소비가 증가하던 문제를 수정했습니다(Anael Gorfinkel의 PR)

4.0.0rc1 이후의 변경 사항:

- 모든 어웨이터블을 받도록 `TaskGroup.start_soon()`의 타입 어노테이션을 수정했습니다(v3.7.0에 이미 있었지만 4.0.0rc1에는 누락됨)
- 서드파티 라이브러리가 `CancelledError`를 잡고 다른 예외를 발생시켜 원래의 취소 메시지를 지우는 문제에 대응하기 위해, asyncio의 `CancelScope`가 스코프 종료 시 취소 예외를 삼켜야 하는지 판단할 때 (취소 메시지에 더해) 취소 횟수도 고려하도록 변경했습니다
- asyncio에서 `TLSListener.handle_handshake_error()`가 오류 대신 `"NoneType: None"`을 기록하게 하던 [CPython 버그](https://github.com/python/cpython/issues/108668)를 우회했습니다(Ganden Schaffner의 PR)
- `create_memory_object_stream()`에 `item_type` 인수를 다시 추가했습니다(그러나 이를 사용하면 사용 중단 경고가 발생하며, 반환된 스트림의 정적 타입에는 아무 영향도 주지 않습니다)
- `to_process.run_sync()` 호출의 일부로 5분 넘게 유휴 상태였던 프로세스가 정리될 때, `anyio.to_process()`가 생성한 프로세스가 프로세스 풀에서 사용할 수 없는 상태로 “유실”되어 메모리 소비가 증가하던 문제를 수정했습니다(Anael Gorfinkel의 PR)

**3.7.1**

- asyncio에서 UNIX 스트림 소켓을 통해 큰 버퍼를 보내는 문제를 수정했습니다
- 몇 가지 사소한 문서 문제(깨진 클래스 링크, 누락된 클래스나 어트리뷰트)를 수정했습니다

**3.7.0**

- Python 3.6 지원을 중단했습니다
- 타입 어노테이션을 개선했습니다:

  - 비동기 제너레이터의 `asend()` 메서드가 반환하는 `async_generator_asend` 객체처럼 약간 더 폭넓은 코루틴류 입력을 허용하고 `trio` 어노테이션과 일치시키기 위해, 이전에 콜러블의 반환 타입으로 `Coroutine[Any, Any, Any]`를 받는다고 어노테이션이 지정되었던 여러 함수와 메서드를 대신 `Awaitable[Any]`를 받도록 수정했습니다:

    - `anyio.run()`
    - `anyio.from_thread.run()`
    - `TaskGroup.start_soon()`
    - `TaskGroup.start()`
    - `BlockingPortal.call()`
    - `BlockingPortal.start_task_soon()`
    - `BlockingPortal.start_task()`

    이 변경은 타입 어노테이션만 변경한 것이며, 런타임 기능은 바뀌지 않았다는 점에 유의하십시오.
  - `TaskStatus` 클래스는 이제 제네릭 프로토콜이며, `task_status.started()`에 전달되는 값의 타입을 나타내도록 매개변수화해야 합니다
  - `Listener` 클래스는 이제 스트림 타입에 대해 공변적입니다
  - `create_memory_object_stream()`은 이제 `item_type`만 전달하는 것을 허용합니다
  - 객체 수신 스트림은 이제 공변적이고, 객체 송신 스트림은 그에 대응하여 반변적입니다
- 클라이언트 측 스트림에서는 항상 `None`을 반환한다는 `SSLSocket.shared_ciphers`의 문서화된 의미와 일치하도록 `TLSAttribute.shared_ciphers`를 변경했습니다
- asyncio 백엔드의 `CapacityLimiter`가 대기 중인 태스크를 (LIFO 대신) FIFO 순서로 정렬하도록 수정했습니다(Conor Stevenson의 PR)
- 스코프에 진입하기 전에 호출하면 asyncio에서 `CancelScope.cancel()`이 작동하지 않던 문제를 수정했습니다
- `trio` 백엔드에서 `open_signal_receiver()`가 일관되지 않게 `signal.Signals` 인스턴스 대신 정수를 산출하던 문제를 수정했습니다
- 대상 콜러블이 `StopIteration`을 발생시키면 asyncio에서 `to_thread.run_sync()`가 멈추던 문제를 수정했습니다
- 태스크가 이벤트 루프를 닫히게 하는 예외를 발생시키면 `start_blocking_portal()`이 부당한 `RuntimeError: This portal is not running`을 발생시키던 문제를 수정했습니다
- 현재 활성 취소 스코프가 취소되었을 때 asyncio에서 `current_effective_deadline()`이 `-inf`를 반환하지 않던 문제를 수정했습니다(Ganden Schaffner의 PR)
- Python 3.11.3과 3.10.11에서 `TLSStream.wrap()`이 기본으로 생성하는 SSL 컨텍스트에 `OP_IGNORE_UNEXPECTED_EOF` 플래그가 의도치 않게 설정되던 문제를 수정했습니다
- Python 3.11에서 asyncio 태스크의 취소 해제를 올바르게 처리하도록 `CancelScope`를 수정했습니다(Nikolay Bryskin의 PR)
- `create_tcp_listener()`를 사용하여 링크 로컬 IPv6 주소에 바인딩하려고 할 때 발생하던 `OSError`를 수정했습니다(그리고 `uvloop`의 관련 버그를 우회했습니다)
- 인터페이스 이름이 포함된 IPv6 링크 로컬 주소에 `anyio.getaddrinfo()`를 사용할 때의 [PyPy 버그](https://foss.heptapod.net/pypy/pypy/-/issues/3938)를 우회했습니다

**3.6.2**

- `AttributeError: 'NonBaseMultiError' object has no attribute '_exceptions'`를 일으키는 AnyIO의 `ExceptionGroup` 클래스와의 비호환성을 피하기 위해 Trio를 < 0.22로 고정했습니다

**3.6.1**

- asyncio 테스트 러너의 예외 핸들러가 `exception` 키를 포함하지 않는 컨텍스트를 제대로 처리하지 못하던 문제를 수정했습니다

**3.6.0**

- 사용자 정의 `Task` 팩토리를 사용할 때 asyncio의 `get_current_task()`에서 발생하던 `TypeError`를 수정했습니다
- `run_process()`와 `open_process()`의 타입 어노테이션을 업데이트했습니다:

  - `command`는 이제 바이트와 바이트의 시퀀스를 받습니다
  - `stdin`, `stdout`, `stderr`는 이제 파일류 객체를 받습니다(John T. Wodder II의 PR)
- 컨텍스트 관리자가 `yield`에 걸쳐 있는 취소 스코프와 태스크 그룹 같은 사용 사례를 가능하게 하기 위해, pytest 플러그인이 비동기 제너레이터 픽스처의 준비(setup) 단계와 해제(teardown) 단계를 모두 단일 태스크 안에서 실행하도록 변경했습니다

**3.5.0**

- `run_process()`와 `open_process()`에 `start_new_session` 키워드 인수를 추가했습니다(Jordan Speicher의 PR)
- 프리미티브를 획득하는 태스크가 절묘한 시점에 (AnyIO가 아닌) 네이티브 취소를 받으면 다음에 획득하려는 태스크가 영원히 대기하게 될 수 있던 asyncio 동기화 프리미티브의 교착 상태를 수정했습니다([#398](https://github.com/agronholm/anyio/issues/398))
- OpenSSL 3.0과의 호환성을 위해 bpo-46313_에 대한 우회 방법을 추가했습니다

**3.4.0**

- `to_thread.run_sync()`, `from_thread.run()`, `from_thread.run_sync()`에서 워커 스레드로의, 그리고 워커 스레드로부터의 컨텍스트 전파를 추가했습니다([#363](https://github.com/agronholm/anyio/issues/363); 일부는 Sebastián Ramírez의 PR을 기반으로 함)

  **참고**: asyncio에서 제대로 작동하려면 Python 3.7이 필요합니다!
- 다른 태스크가 같은 프리미티브를 획득하려고 대기하는 동안 `acquire()`에서 대기 중인 태스크가 취소될 때 발생하던 `Lock`과 `Semaphore` 클래스의 경쟁 조건을 수정했습니다([#387](https://github.com/agronholm/anyio/issues/387))
- 호스트 태스크가 취소되면 `BlockingPortal.wrap_async_context_manager()`에서 비동기 컨텍스트 관리자의 `__aexit__()` 메서드가 호출되지 않던 문제를 수정했습니다([#381](https://github.com/agronholm/anyio/issues/381); Jonathan Slenders의 PR)
- sniffio에서 워커 스레드가 이벤트 루프 스레드로 표시되던 문제를 수정했습니다
- asyncio에서 태스크의 부모 ID가 올바른 값으로 설정되지 않던 문제를 수정했습니다
- IPv6 지원, trio 또는 pytest 플러그인 자동 로드 없이도 테스트 스위트를 실행할 수 있게 했습니다

**3.3.4**

- `TLSStream`이 `standard_compatible=False`로 설정된 상태에서 데이터를 수신하는 동안 상대방이 갑자기 연결을 닫으면, `TLSStream`에서 `EndOfStream` 대신 `BrokenResourceError`가 발생하던 문제를 수정했습니다

**3.3.3**

- asyncio에서 UNIX 소켓 리스너가 수락한 소켓을 논블로킹 모드로 설정하지 않던 문제를 수정했습니다
- asyncio + Windows에서의 오류를 피하기 위해 연결되지 않은 UDP 소켓이 항상 (“any” 인터페이스의) 로컬 포트에 바인딩되도록 변경했습니다

**3.3.2**

- 보호된 중첩 스코프를 빠져나온 후 **모든** 부모 취소 스코프의 레벨 트리거 취소가 재개되지 않던 asyncio의 취소 문제를 수정했습니다([#370](https://github.com/agronholm/anyio/issues/370))

**3.3.1**

- `ExceptionGroup.exceptions` 어트리뷰트에 대한 누락된 문서를 추가했습니다
- (`anyio.run()`의 동작과 일치하도록) asyncio 테스트 러너가 기본적으로 uvloop을 사용하지 않도록 변경했습니다
- `BlockingPortal`을 통해 생성된 태스크에서 `CancelledError`가 발생할 때 asyncio에서 발생하던 `RuntimeError`를 수정했습니다([#357](https://github.com/agronholm/anyio/issues/357))
- 이미 소켓에 데이터를 썼는데 상대방이 갑자기 연결을 닫았을 때 발생하던, 회수되지 않은 예외가 있는 `Future`에 대한 asyncio 경고를 수정했습니다

**3.3.0**

- 비동기 `Path` 클래스를 추가했습니다
- 기존 파일을 비동기 파일 객체로 감싸기 위한 `wrap_file()` 함수를 추가했습니다
- `FileReadStream`과 `FileWriteStream`이 (새로운 비동기 `Path` 클래스를 포함한) 모든 path-like 객체를 받도록 `path` 초기화 인수의 타입을 완화했습니다
- `async_generator` 라이브러리에 대한 불필요한 의존성을 제거했습니다
- `open_file()`에 전달된 인수에 따라 메서드가 `str` 또는 `bytes`를 올바르게 반환하도록 `AsyncFile`의 제네릭을 변경했습니다
- 특정 상황에서 중지 중인 워커 스레드가 여전히 새 작업을 받아들여 멈춤이 발생하던 asyncio 버그를 수정했습니다

**3.2.1**

- asyncio에서 유휴 스레드를 정리할 때 만료된 워커 스레드에 태스크가 할당되는 경우가 있던 문제를 수정했습니다

**3.2.0**

- Python 3.10 호환성을 추가했습니다
- 메모리 객체 스트림을 동기적으로 닫는 기능을 추가했습니다(동기 컨텍스트 관리자로 사용하는 지원 포함)
- 서로 다른 스레드에서 이벤트 루프 정책이 안전하지 않게 변경되는 것을 방지하기 위해 asyncio 백엔드 옵션 `use_uvloop`의 기본값을 `False`로 변경했습니다
- asyncio에서 `loop.run_until_complete()`와 함께 사용할 때 `to_thread.run_sync()`가 두 번째 호출에서 멈추던 문제를 수정했습니다
- 결과를 기다리는 태스크가 취소될 때 `to_thread.run_sync()`가 워커 스레드를 너무 일찍 비활성으로 표시하던 문제를 수정했습니다
- asyncio에서 UNIX 소켓 연결이 실패할 때 발생하던, 닫히지 않은 소켓에 대한 `ResourceWarning`을 수정했습니다
- 동기 컨텍스트 관리자로서의 `open_signal_receiver()`의 타입 어노테이션을 수정했습니다
- `typing.Awaitable` 프로토콜과 일치하도록 `DeprecatedAwaitable(|List|Float).__await__`의 타입 어노테이션을 수정했습니다

**3.1.0**

- `run_process()`와 `open_process`에 `env`와 `cwd` 키워드 인수를 추가했습니다.
- `CancelScope.shield`의 변경 지원을 추가했습니다(John Belmonte의 PR)
- `sleep_forever()`와 `sleep_until()` 함수를 추가했습니다
- 호스트 태스크와 자식 태스크가 `CancelledErrors`만 발생시킨 경우 이제 `ExceptionGroup` 대신 하나의 `CancelledError`만 발생하도록 asyncio 태스크 그룹을 변경하여, 이 예외가 태스크 밖으로 전파될 때 asyncio가 이를 무시할 수 있게 했습니다
- asyncio에서 태스크 이름이 일찍 `str`로 변환되도록 변경했습니다(Thomas Grainger의 PR)
- `loop.run_until_complete()`에서 `to_thread.run_sync()`를 사용할 때 asyncio와 Python 3.6에서 발생하던 `sniffio._impl.AsyncLibraryNotFoundError: unknown async library, or not in async context`를 수정했습니다
- asyncio의 특정 상황에서 나타나던 이상한 `ExceptionGroup: 0 exceptions were raised in the task group`을 수정했습니다
- 이전에 블록된 태스크가 취소될 때 asyncio에서 `wait_all_tasks_blocked()`가 너무 일찍 반환되던 문제를 수정했습니다(Thomas Grainger의 PR)
- `TaskGroup.start()`의 선언된 반환 타입을 수정했습니다(`None`으로 선언되어 있었지만 무엇이든 반환될 수 있음)
- `TextStream.extra_attributes`가 `AttributeError`를 발생시키던 문제를 수정했습니다(Thomas Grainger의 PR)
- `await maybe_async(current_task())`가 `None`을 반환하던 문제를 수정했습니다(Thomas Grainger의 PR)
- 수정: `pickle.dumps(current_task())`가 이제 `None`으로 피클하는 대신 올바르게 `TypeError`를 발생시킵니다(Thomas Grainger의 PR)
- `Event.wait()`의 반환 타입 어노테이션을 수정했습니다(`bool` → `None`)(Thomas Grainger의 PR)
- 기본값의 타입 또는 담긴 값의 타입을 반환하도록 `RunVar.get()`의 반환 타입 어노테이션을 수정했습니다(Thomas Grainger의 PR)
- 사용 중단 경고 메시지가 `maybe_awaitable()`이 아니라 `maybe_async()`를 언급하도록 수정했습니다(Thomas Grainger의 PR)
- 이전에 누락되어 있던 모든 함수와 메서드의 인수 타입과 반환 타입을 채웠습니다(Thomas Grainger의 PR)

**3.0.1**

- 정리 콜백을 설정하기 위한 “루트” 태스크를 찾을 수 없을 때 asyncio에서 `to_thread.run_sync()`가 `RuntimeError`를 발생시키던 문제를 수정했습니다. 이는 적어도 Tornado에서, 그리고 아마도 asyncio 호환 모드의 Twisted에서도 문제였습니다. 워커 스레드의 수명은 이제 현재 스코프에서 시작하는 최상위 취소 스코프 계층의 호스트 태스크에, 활성 취소 스코프가 없으면 현재 태스크에 묶입니다.

**3.0.0**

- Curio 지원이 중단되었습니다(그 이유는 [FAQ](faq.md) 참조)
- API 변경 사항:

  - **하위 호환되지 않음** `anyio.abc.` 아래의 하위 모듈이 비공개가 되었습니다(이제부터는 `anyio.abc`만 사용하십시오).
  - **하위 호환되지 않음** 다음 메서드는 이전에 코루틴 메서드였으나 동기 메서드로 변환되었습니다:

    - `MemoryObjectReceiveStream.receive_nowait()`
  - 다음 함수와 메서드는 더 이상 비동기가 아니지만 여전히 await할 수 있습니다(그렇게 하면 사용 중단 경고가 발생함):

    - `current_time()`
    - `current_effective_deadline()`
    - `get_current_task()`
    - `get_running_tasks()`
    - `CancelScope.cancel()`
    - `CapacityLimiter.acquire_nowait()`
    - `CapacityLimiter.acquire_on_behalf_of_nowait()`
    - `Condition.release()`
    - `Event.set()`
    - `Lock.release()`
    - `MemoryObjectSendStream.send_nowait()`
    - `Semaphore.release()`
  - 다음 함수는 이제 비동기 컨텍스트 관리자 대신 동기 컨텍스트 관리자를 반환합니다(비동기 컨텍스트 관리자로 사용하면 사용 중단 경고가 발생함):

    - `fail_after()`
    - `move_on_after()`
    - `open_cancel_scope()`(이제 `CancelScope()`, 아래 참조)
    - `open_signal_receiver()`
  - 다음 함수와 메서드는 이름이 바뀌거나 이동되었습니다(이제 이전 이름으로 사용하면 사용 중단 경고가 발생함):

    - `create_blocking_portal()` → `anyio.from_thread.BlockingPortal()`
    - `create_capacity_limiter()` → `anyio.CapacityLimiter()`
    - `create_event()` → `anyio.Event()`
    - `create_lock()` → `anyio.Lock()`
    - `create_condition()` → `anyio.Condition()`
    - `create_semaphore()` → `anyio.Semaphore()`
    - `current_default_worker_thread_limiter()` →
      `anyio.to_thread.current_default_thread_limiter()`
    - `open_cancel_scope()` → `anyio.CancelScope()`
    - `run_sync_in_worker_thread()` → `anyio.to_thread.run_sync()`
    - `run_async_from_thread()` → `anyio.from_thread.run()`
    - `run_sync_from_thread()` → `anyio.from_thread.run_sync()`
    - `BlockingPortal.spawn_task` → `BlockingPortal.start_task_soon`
    - `CapacityLimiter.set_total_tokens()` → `limiter.total_tokens = ...`
    - `TaskGroup.spawn()` → `TaskGroup.start_soon()`
  - **하위 호환되지 않음** `start_blocking_portal()`은 이제 컨텍스트 관리자로 사용해야 합니다(더 이상 BlockingPortal을 반환하지 않고, 이를 산출하는 컨텍스트 관리자를 반환함)
  - **하위 호환되지 않음** `BlockingPortal.stop_from_external_thread()` 메서드(이제 대신 `portal.call(portal.stop)`을 사용하십시오)
  - **하위 호환되지 않음** `SocketStream`과 `SocketListener` 클래스가 제네릭이 아니게 되었습니다
  - 동결(frozen)되지 않은 모든 데이터클래스를 `eq=False`로 해시 가능하게 만들었습니다
  - `BlockingPortal`에서 `__slots__`를 제거했습니다

  이러한 변경에 대응하는 방법은 [마이그레이션 문서](migration.md)를 참조하십시오.
- 동기 코드 실행 개선:

  - `run_sync_from_thread()` 함수를 추가했습니다
  - 워커 프로세스에서 코드를 실행하기 위한 `run_sync_in_process()` 함수를 추가했습니다(이 기능에 도움을 주신 Richard Sheridan 님께 크게 감사드립니다!)
- 소켓 및 스트리밍 개선:

  - 파일 디스크립터를 보내고 받을 수 있는 `UNIXSocketStream` 클래스를 추가했습니다
  - `FileReadStream`과 `FileWriteStream` 클래스를 추가했습니다
  - `create_unix_listener()`는 이제 (`OSError: Address already in use`를 발생시키는 대신) 진행하기 전에 지정된 경로에 있는 기존 소켓을 제거합니다
- 태스크 그룹 및 취소 개선:

  - `TaskGroup.start()` 메서드와 그에 대응하는 `BlockingPortal.start_task()` 메서드를 추가했습니다
  - (`BlockingPortal.spawn_task()`에서 이름이 바뀐) `BlockingPortal.start_task_soon()`에 `name` 인수를 추가했습니다
  - `CancelScope.deadline`을 쓰기 가능하도록 변경했습니다
  - `anyio.lowlevel` 모듈에 다음 함수를 추가했습니다:

    - `checkpoint()`
    - `checkpoint_if_cancelled()`
    - `cancel_shielded_checkpoint()`
- 동기화 프리미티브의 개선 및 변경:

  - `Lock.acquire_nowait()`, `Condition.acquire_nowait()`, `Semaphore.acquire_nowait()` 메서드를 추가했습니다
  - `Event`, `Lock`, `Condition`, `Semaphore`, `CapacityLimiter`, `MemoryObjectReceiveStream`, `MemoryObjectSendStream`에 `statistics()` 메서드를 추가했습니다
  - `Lock`과 `Condition`은 이제 이를 획득한 태스크만 해제할 수 있습니다. 이전에는 Trio만 이를 강제했지만 이제 이 동작은 모든 백엔드에서 일관됩니다.
  - `CapacityLimiter.total_tokens` 프로퍼티는 이제 쓰기 가능하며, `CapacityLimiter.set_total_tokens()`는 사용 중단되었습니다
  - `Semaphore`에 `max_value` 프로퍼티를 추가했습니다
- asyncio 관련 개선(이들 대부분에 힘써 주신 Thomas Grainger 님께 크게 감사드립니다!):

  - 취소 스코프가 이제 (명시적인 AnyIO 체크포인트가 없는) 네이티브 asyncio 코루틴 함수에서도 제대로 적용됩니다
  - 진입하기도 전에 취소 스코프를 빠져나가려고 하면 `RuntimeError`를 발생시키도록 asyncio `CancelScope`를 변경했습니다
  - asyncio 테스트 러너가 비동기 콜백과 묶이지 않은(unbound) 네이티브 태스크에서 처리되지 않은 예외를 포착하고, 테스트 함수(또는 비동기 픽스처의 준비나 해제)가 완료된 후 이를 발생시키도록 변경했습니다
  - 백엔드 간 일관성을 위해, asyncio의 `TaskGroup.start_soon()`(이전의 `spawn()`) 메서드가 태스크를 시작하기 직전에 대상 함수를 호출하도록 변경했습니다
  - asyncio의 `TaskGroup.start_soon()`(이전의 `spawn()`) 메서드가 Python 3.8 이상에서 코루틴 래퍼를 사용하지 않도록 변경하고, 이전 Python에서는 트레이스백에서 래퍼를 숨기기 위한 힌트를 추가했습니다(Pytest, Sentry 등이 지원함)
  - asyncio의 기본 스레드 리미터가 `RunVar`를 사용하도록 변경하여 현재 이벤트 루프로 스코프를 한정함으로써, 실행 중인 여러 이벤트 루프 사이의 잠재적인 충돌을 방지했습니다
  - asyncio에서 이제 `run_sync_in_worker_thread()`에 스레드 풀링이 사용됩니다
  - 활성 취소 스코프가 없을 때 asyncio에서 `current_effective_deadline()`이 `KeyError`를 발생시키던 문제를 수정했습니다
- 변수의 스코프를 실행 중인 이벤트 루프로 한정하기 위한 `RunVar` 클래스를 추가했습니다

**2.2.0**

- AnyIO 3과의 상위 호환성을 돕기 위해 `maybe_async()`와 `maybe_async_cm()` 함수를 추가했습니다
- 상대방으로부터 하프 클로즈(half-close)를 받으면 전체 연결이 종료되던 asyncio의 소켓 스트림 버그를 수정했습니다
- Python 3.8 이상의 asyncio에서 네이티브 태스크 이름이 설정되지 않던 문제를 수정했습니다
- `TLSStream.send_eof()`가 예상되는 `NotImplementedError` 대신 `ValueError`를 발생시키던 문제를 수정했습니다
- 함수가 실행되기 전에 취소 스코프가 취소되면 asyncio와 curio에서 `open_signal_receiver()`가 멈추던 문제를 수정했습니다
- Trio 테스트 러너가 `BaseException`에서 부당한 테스트 오류를 일으키던 문제를 수정했습니다(Matthias Urlichs의 PR)
- `ExceptionGroup`의 포매팅된 출력에 줄바꿈이 너무 많이 포함되던 문제를 수정했습니다

**2.1.0**

- `BlockingPortal`에 `spawn_task()`와 `wrap_async_context_manager()` 메서드를 추가했습니다
- `TLSListener`에 `handshake_timeout`과 `error_handler` 매개변수를 추가했습니다
- trio 백엔드의 `Event` 객체가 `anyio.abc.Event`를 상속하지 않던 문제를 수정했습니다
- 취소될 때 asyncio에서 `run_sync_in_worker_thread()`가 `UnboundLocalError`를 발생시키던 문제를 수정했습니다
- 상대방의 연결이 끊겼을 때 소켓 스트림의 `send()`가 asyncio에서는 아무 예외도 발생시키지 않고, trio와 curio에서는 감싸지 않은 `BrokenPipeError`를 발생시키던 문제를 수정했습니다
- 항목을 받은 직후 마지막 수신자가 닫힐 때 `MemoryObjectSendStream.send()`가 `BrokenResourceError`를 발생시키던 문제를 수정했습니다
- asyncio에서 `SocketListener`를 닫을 때 발생하던 `ValueError: Invalid file descriptor: -1`을 수정했습니다

**2.0.2**

- asyncio에서 `AttributeError: 'async_generator_asend' object has no attribute 'cr_await'`가 발생하던 또 다른 경우를 수정했습니다

**2.0.1**

- 깨져 있던 `MultiListener.extra()`를 수정했습니다(daa의 PR)
- 종료 핸드셰이크 후 스트림에서 수신하려고 할 때 `TLSStream`이 `EndOfStream`을 발생시키는 대신 빈 바이트 객체를 반환하던 문제를 수정했습니다
- asyncio에서 비동기 테스트 픽스처 안의 태스크 그룹 스코프를 취소할 때 발생하던 `AttributeError`를 수정했습니다
- 네이티브 태스크가 비동기 제너레이터의 `asend()` 메서드를 기다리고 있으면 asyncio에서 `wait_all_tasks_blocked()`가 `AttributeError`를 발생시키던 문제를 수정했습니다

**2.0.0**

- 일반적인 새 기능:

  - 서브프로세스 지원을 추가했습니다
  - 외부 스레드에서 이벤트 루프 스레드의 함수를 실행할 수 있게 하는 “블로킹 포털” 지원을 추가했습니다
  - 비동기 리소스를 가능한 한 빨리 닫기 위한 `anyio.aclose_forcefully()` 함수를 추가했습니다
- 일반적인 변경/수정:

  - **하위 호환되지 않음** 일부 함수의 이름이 바뀌거나 제거되었습니다(소켓/파일 I/O API 변경은 아래 참조):

    - `finalize()` → (제거됨; 대신 `contextlib.aclosing()`을 사용하십시오)
    - `receive_signals()` → `open_signal_receiver()`
    - `run_in_thread()` → `run_sync_in_worker_thread()`
    - `current_default_thread_limiter()` → `current_default_worker_thread_limiter()`
    - `ResourceBusyError` → `BusyResourceError`
  - **하위 호환되지 않음** 예외 클래스가 최상위 패키지로 이동되었습니다
  - Python 3.5 지원을 중단했습니다
  - trio와 curio의 최소 버전을 각각 v0.16과 v1.4로 올렸습니다
  - trio의 `MultiError`와 일치하도록 `ExceptionGroup`의 `repr()`을 변경했습니다
- 백엔드별 변경 및 수정:

  - `asyncio`: `ProactorEventLoop` 지원을 추가했습니다. 이를 통해 AnyIO를 진입점으로 사용하지 않더라도 Windows의 asyncio 애플리케이션에서 AnyIO를 사용할 수 있습니다.
  - `asyncio`: asyncio 백엔드는 이제 내부적으로 `asyncio.run()`을 사용하며, 이는 비동기 제너레이터를 올바르게 종료하고 남은 네이티브 태스크를 취소합니다
  - `curio`: 태스크를 두 번만 취소할 수 있는 제한을 우회했습니다(그 이후의 취소는 무시되었음)
  - `asyncio` + `curio`: 취소 검사가 이제 `sleep(0)`을 호출하여 스케줄러가 다른 태스크로 전환할 수 있습니다
  - `asyncio` + `curio`: 호스트 이름 확인이 이제 [IDNA 2008](https://tools.ietf.org/html/rfc5895)을 사용합니다(trio와 마찬가지로 UTS 46 호환성 매핑 사용)
  - `asyncio` + `curio`: 태스크 그룹이 하위 태스크가 끝나기를 기다리는 동안 자신의 취소 스코프가 취소되면 하위 태스크를 방치하던 버그를 수정했습니다
  - `asyncio` + `curio`: 안쪽 태스크 그룹의 단일 예외가 바깥쪽 태스크 그룹에서 다시 발생할 때의 재귀적 트레이스백을 수정했습니다
- 소켓/스트림 변경:

  - **하위 호환되지 않음** 스트림 클래스 구조가 완전히 개편되었습니다. 이제 수신 스트림과 송신 스트림, 바이트 스트림, 신뢰성 있는 객체 스트림과 신뢰성 없는 객체 스트림에 대한 별도의 추상 기본 클래스가 있습니다. 스트림 래퍼는 이 새로운 ABC 구조와, `.extra(...)`를 통해 래퍼 체인에서 원하는 어트리뷰트를 조회할 수 있는 새로운 “타입이 지정된 추가 어트리뷰트” 시스템으로 훨씬 더 잘 지원됩니다.
  - **하위 호환되지 않음** 소켓 서버 기능이 네트워크에 구애받지 않는 리스너 시스템으로 리팩터링되었습니다
  - **하위 호환되지 않음** TLS 기능이 `SocketStream`에서 분리되어 이제 모든 양방향 바이트 기반 스트림에서 작동할 수 있습니다. 이제 UNIX 소켓이나 심지어 메모리 객체 스트림을 통해서도 TLS로 암호화된 통신 경로를 설정할 수 있습니다. `TLSRequired` 예외도 더 이상 필요하지 않으므로 제거되었습니다.
  - **하위 호환되지 않음** 버퍼링 기능(`receive_until()`과 `receive_exactly()`)이 `SocketStream`에서 스트림 래퍼 클래스(`anyio.streams.buffered.BufferedByteReceiveStream`)로 분리되었습니다
  - **하위 호환되지 않음** IPv6 주소는 이제 2-튜플로 보고됩니다. 원래의 4-튜플 형태에 0이 아닌 스코프 ID가 포함되어 있으면 `%`를 구분자로 하여 주소에 덧붙입니다.
  - **하위 호환되지 않음** 바이트 스트림(소켓 스트림 포함)은 이제 스트림이 상대 쪽에서 닫혔을 때 빈 바이트 객체를 반환하는 대신 `EndOfStream`을 발생시킵니다
  - **하위 호환되지 않음** 소켓 API에 변경 사항이 있습니다:

    - `create_tcp_server()` → `create_tcp_listener()`
    - `create_unix_server()` → `create_unix_listener()`
    - `create_udp_socket()`의 일부 매개변수가 변경되었습니다:

      - `interface` → `local_address`
      - `port` → `local_port`
      - `reuse_address`가 `reuse_port`로 대체되었습니다(그리고 `SO_REUSEADDR` 대신 `SO_REUSEPORT`를 설정합니다)
    - `connect_tcp()`의 일부 매개변수가 변경되었습니다:

      - `address` → `remote_address`
      - `port` → `remote_port`
      - `bind_host` → `local_address`
      - `bind_port` → (제거됨)
      - `autostart_tls` → `tls`
      - `tls_hostname` (새 매개변수, 인증서를 `remote_address`가 아닌 다른 것과 대조하려는 경우)
    - `connect_tcp()`는 이제 TLS가 활성화된 경우 `TLSStream`을 반환합니다
    - `notify_socket_closing()`은 AnyIO에서 더 이상 사용하지 않으므로 제거되었습니다
    - `SocketStream`의 메서드와 어트리뷰트에 변경 사항이 있습니다:

      > - `address` → `.extra(SocketAttribute.local_address)`
      > - `alpn_protocol` → `.extra(TLSAttribute.alpn_protocol)`
      > - `close()` → `aclose()`
      > - `get_channel_binding` → `.extra(TLSAttribute.channel_binding_tls_unique)`
      > - `cipher` → `.extra(TLSAttribute.cipher)`
      > - `getpeercert` → `.extra(SocketAttribute.peer_certificate)` 또는 `.extra(SocketAttribute.peer_certificate_binary)`
      > - `getsockopt()` → `.extra(SocketAttribute.raw_socket).getsockopt(...)`
      > - `peer_address` → `.extra(SocketAttribute.remote_address)`
      > - `receive_chunks()` → (제거됨; 대신 스트림에 `async for`를 사용하십시오)
      > - `receive_delimited_chunks()` → (제거됨)
      > - `receive_exactly()` → `BufferedReceiveStream.receive_exactly()`
      > - `receive_some()` → `receive()`
      > - `receive_until()` → `BufferedReceiveStream.receive_until()`
      > - `send_all()` → `send()`
      > - `setsockopt()` → `.extra(SocketAttribute.raw_socket).setsockopt(...)`
      > - `shared_ciphers` → `.extra(TLSAttribute.shared_ciphers)`
      > - `server_side` → `.extra(TLSAttribute.server_side)`
      > - `start_tls()` → `stream = TLSStream.wrap(...)`
      > - `tls_version` → `.extra(TLSAttribute.tls_version)`
    - `UDPSocket`의 메서드와 어트리뷰트에 변경 사항이 있습니다:

      - `address` → `.extra(SocketAttribute.local_address)`
      - `getsockopt()` → `.extra(SocketAttribute.raw_socket).getsockopt(...)`
      - `port` → `.extra(SocketAttribute.local_port)`
      - `receive()`는 더 이상 최대 바이트 수 인수를 받지 않습니다
      - `receive_packets()` → (제거됨; 대신 UDP 소켓에 `async for`를 사용하십시오)
      - `send()` → 새로운 `UnreliableObjectStream` 인터페이스와의 호환성을 위해 이제 대상으로 튜플(address, port)이 필요합니다. `sendto()` 메서드는 이전 `send()` 메서드처럼 작동합니다.
      - `setsockopt()` → `.extra(SocketAttribute.raw_socket).setsockopt(...)`
  - **하위 호환되지 않음** `max_size` 매개변수가 나타나는 모든 곳에서 이름을 `max_bytes`로 바꿨습니다(이전에는 일부 서브클래스에서 일관되지 않게 `max_bytes`라는 이름이 사용되었음)
  - 큐를 대체하는 메모리 객체 스트림을 추가했습니다
  - 유니코드 문자열을 인코딩/디코딩하기 위한 스트림 래퍼를 추가했습니다
  - TCP 리스너와 UDP 소켓에 `SO_REUSEPORT` 옵션 지원을 추가했습니다(모두 이 옵션이 설정되어 있는 한 둘 이상의 소켓을 같은 주소/포트 조합에 바인딩할 수 있음)
  - 모든 (양방향) 스트림에 `send_eof()` 메서드가 추가되었습니다
- 파일 I/O 변경:

  - **하위 호환되지 않음** 비동기 파일 I/O 기능은 이제 백엔드 네이티브 클래스 대신 공통 코드 베이스(`anyio.AsyncFile`)를 사용합니다
  - **하위 호환되지 않음** 파일 I/O API의 함수와 메서드에 변경 사항이 있습니다:

    - `aopen()` → `open_file()`
    - `AsyncFileclose()` → `AsyncFileaclose()`
- 태스크 동기화 변경:

  - **하위 호환되지 않음** 큐가 메모리 객체 스트림으로 대체되었습니다
  - **하위 호환되지 않음** `Lock`, `Condition`, `Semaphore` 클래스에 `acquire()`와 `release()` 메서드를 추가했습니다
  - **하위 호환되지 않음** `Event.clear()` 메서드를 제거했습니다. 이제 이전 이벤트 객체를 비우는 대신 새 객체로 교체해야 합니다.
  - asyncio와 curio에서 `Condition.wait()`가 작동하지 않던 문제를 수정했습니다(Matt Westcott의 PR)
- 테스트 변경:

  - **하위 호환되지 않음** pytest 플러그인의 `--anyio-backends` 명령줄 옵션을 제거했습니다. 임시 필터링에는 `-k` 옵션을 사용하고, 기본적으로 테스트를 실행할 백엔드를 제어하려면 `anyio_backend` 픽스처를 사용하십시오.
  - 테스트와 관련된 모든 비동기 픽스처를 같은 이벤트 루프 안에서 실행하도록 pytest 플러그인을 리팩터링하여 비동기 픽스처가 훨씬 더 유용해졌습니다
  - pytest 플러그인의 Hypothesis 지원을 수정했습니다(실제로는 Hypothesis 테스트를 전혀 실행하지 않고 있었음)

**1.4.0**

- 비동기 이름 확인 함수(`anyio.getaddrinfo()`와 `anyio.getnameinfo()`)를 추가했습니다
- `anyio.create_udp_socket()`에 `family`와 `reuse_address` 매개변수를 추가했습니다(멀티캐스트 지원을 가능하게 함; 테스트는 Matthias Urlichs가 기여함)
- asyncio와 curio에서 `fail.after(0)`이 타임아웃 오류를 발생시키지 않던 문제를 수정했습니다
- 일부 상황에서 `move_on_after()`와 `fail_after()`가 curio에서 멈추던 문제를 수정했습니다
- 소켓 작업이 타임아웃으로 태스크를 취소하는 것을 허용하지 않던 문제를 수정했습니다
- 실제로는 그렇지 않은데 반환된 데이터에 구분자가 포함된다고 주장하던 `Stream.receive_until()`의 API 문서를 수정했습니다
- 모든 백엔드에서 기본 태스크 이름을 통일했습니다
- asyncio와 curio에서 `wait_all_tasks_blocked()`가 더 이상 `sleep(0)`에서 대기 중인 태스크를 블록된 것으로 간주하지 않습니다
- (기반 구현에서 이미 지원하던) `IPAddress` 객체를 포함하도록 `UDPSocket.send()`의 `address` 매개변수 타입을 수정했습니다
- 동기 이름 확인으로 블로킹되는 것을 피하기 위해 `socket.sendto()`를 호출하기 전에 `anyio.getaddrinfo()`로 호스트 이름을 확인하도록 `UDPSocket.send()`를 수정했습니다
- 이름 조회에 `anyio.getaddrinfo()`를 사용하도록 전환했습니다

**1.3.1**

- trio 0.15로 인해 발생하던 경고를 수정했습니다
- uvloop과 Python 3.9 사이의 호환성 문제(`shutdown_default_executor()` 메서드 누락)를 우회했습니다

**1.3.0**

- Curio 1.0과의 호환성을 수정했습니다
- 각 테스트에 사용되는 AnyIO 백엔드와 백엔드 옵션을 세밀하게 제어할 수 있게 했습니다
- `SocketStream` 인터페이스에 `address`와 `peer_address` 프로퍼티를 추가했습니다

**1.2.3**

- 릴리스를 다시 패키징했습니다(v1.2.2에는 임포트를 깨뜨리는 실험적 브랜치의 추가 파일이 포함되어 있었음)

**1.2.2**

- 태스크가 이전에 취소 예외를 받은 경우 asyncio에서 취소 스코프로부터 `CancelledError`가 누출되던 문제를 수정했습니다
- 제너레이터 기반 태스크를 취소할 때 발생하던 `AttributeError`를 수정했습니다(asyncio)
- 제너레이터 기반 태스크에서 `wait_all_tasks_blocked()`가 작동하지 않던 문제를 수정했습니다(asyncio)
- 이전 시도가 성공한 경우 `connect_tcp()`의 불필요한 지연을 수정했습니다
- 여러 연결 시도가 동시에 성공하면 `connect_tcp()`에서 발생하던 `AssertionError`를 수정했습니다

**1.2.1**

- 취소 오류가 예외 그룹에 포함되어 있을 때 태스크 그룹에서 누출되던 문제를 수정했습니다
- Windows에서 trio v0.13 호환성을 수정했습니다
- 용량이 0으로 정의되었을 때 백엔드 간에 큐 용량이 일관되지 않던 문제를 수정했습니다(trio = 0, 나머지 = 무한)
- 소켓 생성 실패로 `connect_tcp()`가 크래시되던 문제를 수정했습니다

**1.2.0**

- 선택한 백엔드 목록에 대해 일반 pytest 테스트 함수를 매개변수화할 수 있는 기능을 추가했습니다
- `CapacityLimiter`에 `set_total_tokens()` 메서드를 추가했습니다
- `anyio.current_default_thread_limiter()` 함수를 추가했습니다
- `anyio.run_in_thread()`에 `cancellable` 매개변수를 추가했습니다
- `anyio.connect_tcp()`에 Happy Eyeballs([**RFC 6555**](https://datatracker.ietf.org/doc/html/rfc6555.html)) 알고리즘을 구현했습니다
- 취소 스코프의 진입과 종료가 서로 다른 태스크에서 일어날 때 asyncio와 curio에서 발생하던 `KeyError`를 수정했습니다
- `asyncio.Event()`의 `loop` 인수에 대한 Python 3.8의 사용 중단 경고를 수정했습니다
- Windows에서 asyncio를 사용할 때 네트워크 기능이 계속 작동하도록 `asyncio.run`에서 `WindowsSelectorEventLoopPolicy`를 강제로 사용하게 했습니다
- 워커 스레드가 이제 trio뿐 아니라 모든 백엔드에서 `daemon=True`로 생성됩니다
- trio v0.11 지원을 중단했습니다

**1.1.0**

- `anyio.create_condition()`에 `lock` 매개변수를 추가했습니다(Matthias Urlichs의 PR)
- 큐의 비동기 반복을 추가했습니다(Matthias Urlichs의 PR)
- 용량 리미터를 추가했습니다
- 용량 리미터를 사용하여 최대 스레드 수를 제한하는 기능을 추가했습니다
- trio v0.12와의 호환성을 수정했습니다
- `create_tcp_server()`, `connect_tcp()`, `create_udp_socket()`의 IPv6 지원을 수정했습니다
- asyncio와 curio에서 태스크가 워커 스레드를 실행하는 동안 태스크 취소를 잘못 처리하던 문제를 수정했습니다

**1.0.0**

- `anyio.aopen()`과 pathlib2_의 호환성을 수정했습니다
- asyncio와 curio에서 중첩된 스코프의 타임아웃이 전파되지 않던 문제를 수정했습니다(Matthias Urlichs의 PR)
- asyncio에서 소켓 닫힘 알림의 호출 순서가 잘못되어 있던 문제를 수정했습니다(주로 Windows에 영향)
- 비공개임을 더 잘 나타내기 위해 백엔드 모듈 이름 앞에 밑줄을 붙였습니다

**1.0.0rc2**

- asyncio와 curio의 동작이 trio의 동작과 일치하지 않던 일부 취소의 특수한 경우를 수정했습니다. 도움을 주신 Joshua Oreman 님께 감사드립니다.
- asyncio와 curio에서 `current_effective_deadline()`이 보호된 취소 스코프를 고려하지 않던 문제를 수정했습니다
- 기한이 이미 지난 상태에서 취소 스코프에 진입할 때 asyncio와 curio에서 태스크 취소가 즉시 일어나지 않던 문제를 수정했습니다
- 취소 예외만 포함된 예외 그룹이 asyncio와 curio에서 타임아웃된 취소 스코프에 의해 삼켜지지 않던 문제를 수정했습니다
- `current_time()` 함수를 추가했습니다
- `CancelledError`를 `get_cancelled_exc_class()`로 교체했습니다
- [Hypothesis](https://hypothesis.works/) 지원을 추가했습니다
- [**PEP 561**](https://peps.python.org/pep-0561/) 지원을 추가했습니다
- asyncio 백엔드에서 사용 가능한 경우 기본적으로 uvloop을 사용합니다(단, CPython에서만)

**1.0.0rc1**

- `setsockopt()`이 기반 메서드에 옵션을 잘못된 방식으로 전달하던 문제를 수정했습니다
- 중첩된 태스크 그룹의 취소 전파를 수정했습니다
- `get_running_tasks()`가 다른 이벤트 루프의 태스크를 반환하던 문제를 수정했습니다
- `anyio.TaskInfo`에 `parent_id` 어트리뷰트를 추가했습니다
- `get_current_task()` 함수를 추가했습니다
- 여러 태스크가 동시에 소켓에서 읽거나 소켓에 쓰는 것을 방지하는 가드를 추가했습니다
- `notify_socket_close()` 함수를 추가했습니다

**1.0.0b2**

- `anyio.get_running_tasks()`를 통한 실행 중인 태스크의 인트로스펙션을 추가했습니다
- `SocketStream` API에 `getsockopt()`과 `setsockopt()` 메서드를 추가했습니다
- `BaseSocket.sendall()`이 큰 버퍼를 잘못 처리하던 문제를 수정했습니다
- trio v0.11과의 호환성을 수정하고 필요한 최소 버전을 해당 버전으로 올렸습니다

**1.0.0b1**

- 최초 릴리스
